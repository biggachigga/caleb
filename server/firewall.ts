import rateLimit from 'express-rate-limit';
import slowDown from 'express-slow-down';
import helmet from 'helmet';
import cors from 'cors';
import { Request, Response, NextFunction } from 'express';

// IP allowlist/blocklist
const blockedIPs = new Set<string>();
const allowedIPs = new Set<string>(); // Empty means allow all (except blocked)

// Suspicious activity tracking
const suspiciousActivity = new Map<string, { count: number; lastSeen: Date }>();

// Rate limiting configurations
export const generalRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: Request, res: Response) => {
    logSuspiciousActivity(req.ip!, 'rate_limit_exceeded');
    res.status(429).json({
      error: 'Too many requests from this IP, please try again later.',
      retryAfter: '15 minutes'
    });
  }
});

export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit authentication attempts
  message: {
    error: 'Too many authentication attempts, please try again later.',
    retryAfter: '15 minutes'
  },
  skipSuccessfulRequests: true,
  handler: (req: Request, res: Response) => {
    logSuspiciousActivity(req.ip!, 'auth_rate_limit_exceeded');
    res.status(429).json({
      error: 'Too many authentication attempts, please try again later.',
      retryAfter: '15 minutes'
    });
  }
});

export const apiRateLimit = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 30, // Limit API calls
  message: {
    error: 'API rate limit exceeded, please slow down.',
    retryAfter: '1 minute'
  }
});

// Speed limiter for gradual slowdown
export const speedLimiter = slowDown({
  windowMs: 15 * 60 * 1000, // 15 minutes
  delayAfter: 50, // Allow 50 requests per windowMs without delay
  delayMs: (used) => {
    return (used - 50) * 100; // Add 100ms delay per request after delayAfter
  },
  maxDelayMs: 5000, // Maximum delay of 5 seconds
});

// Security headers configuration
export const securityHeaders = helmet({
  contentSecurityPolicy: process.env.NODE_ENV === 'production' ? {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:", "blob:"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
      connectSrc: ["'self'", "https://api.openai.com", "https://api.deepseek.com", "wss:", "ws:"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: [],
    },
  } : false, // Disable CSP in development
  crossOriginEmbedderPolicy: false, // Disable for development
  hsts: process.env.NODE_ENV === 'production' ? {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  } : false
});

// CORS configuration
export const corsOptions = {
  origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
    // In development, be more permissive
    if (process.env.NODE_ENV === 'development') {
      return callback(null, true);
    }
    
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);
    
    // In production, check against allowed domains
    const allowedOrigins = [
      process.env.FRONTEND_URL,
      process.env.DOMAIN_URL,
      // Add your production domains here
    ].filter(Boolean);
    
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    
    logSuspiciousActivity(origin, 'cors_violation');
    return callback(new Error('Not allowed by CORS'), false);
  },
  credentials: true,
  optionsSuccessStatus: 200
};

// IP filtering middleware
export const ipFilter = (req: Request, res: Response, next: NextFunction) => {
  const clientIP = getClientIP(req);
  
  // Check if IP is blocked
  if (blockedIPs.has(clientIP)) {
    logSuspiciousActivity(clientIP, 'blocked_ip_attempt');
    return res.status(403).json({ 
      error: 'Access denied from this IP address' 
    });
  }
  
  // If allowlist is configured, check if IP is allowed
  if (allowedIPs.size > 0 && !allowedIPs.has(clientIP)) {
    logSuspiciousActivity(clientIP, 'unauthorized_ip_attempt');
    return res.status(403).json({ 
      error: 'Access denied: IP not in allowlist' 
    });
  }
  
  next();
};

// Request validation middleware
export const validateRequest = (req: Request, res: Response, next: NextFunction) => {
  const clientIP = getClientIP(req);
  
  // Check for suspicious patterns
  const suspiciousPatterns = [
    /\.\./,  // Path traversal
    /<script/i,  // XSS attempts
    /union.*select/i,  // SQL injection
    /base64_decode/i,  // Code injection
    /eval\(/i,  // Code execution
  ];
  
  const requestData = JSON.stringify({
    url: req.url,
    query: req.query,
    body: req.body,
    headers: req.headers
  });
  
  for (const pattern of suspiciousPatterns) {
    if (pattern.test(requestData)) {
      logSuspiciousActivity(clientIP, 'malicious_pattern_detected');
      return res.status(400).json({ 
        error: 'Invalid request detected' 
      });
    }
  }
  
  // Check request size
  const maxSize = 1024 * 1024; // 1MB
  if (req.get('content-length') && parseInt(req.get('content-length')!) > maxSize) {
    logSuspiciousActivity(clientIP, 'oversized_request');
    return res.status(413).json({ 
      error: 'Request too large' 
    });
  }
  
  next();
};

// Logging and monitoring
function logSuspiciousActivity(identifier: string, activity: string) {
  const now = new Date();
  const key = `${identifier}:${activity}`;
  
  const existing = suspiciousActivity.get(key);
  if (existing) {
    existing.count++;
    existing.lastSeen = now;
  } else {
    suspiciousActivity.set(key, { count: 1, lastSeen: now });
  }
  
  console.warn(`[FIREWALL] Suspicious activity: ${activity} from ${identifier} (count: ${suspiciousActivity.get(key)?.count})`);
  
  // Auto-block after multiple suspicious activities
  let totalSuspicious = 0;
  for (const [key, data] of suspiciousActivity) {
    if (key.startsWith(identifier)) {
      totalSuspicious += data.count;
    }
  }
  
  if (totalSuspicious >= 10) {
    blockIP(identifier);
  }
}

// IP management functions
export function blockIP(ip: string) {
  blockedIPs.add(ip);
  console.warn(`[FIREWALL] IP ${ip} has been blocked due to suspicious activity`);
}

export function unblockIP(ip: string) {
  blockedIPs.delete(ip);
  console.info(`[FIREWALL] IP ${ip} has been unblocked`);
}

export function addToAllowlist(ip: string) {
  allowedIPs.add(ip);
  console.info(`[FIREWALL] IP ${ip} added to allowlist`);
}

export function removeFromAllowlist(ip: string) {
  allowedIPs.delete(ip);
  console.info(`[FIREWALL] IP ${ip} removed from allowlist`);
}

// Utility functions
function getClientIP(req: Request): string {
  return (
    req.ip ||
    req.headers['x-forwarded-for'] as string ||
    req.headers['x-real-ip'] as string ||
    req.connection.remoteAddress ||
    'unknown'
  ).split(',')[0].trim();
}

// Cleanup old suspicious activity records (run periodically)
export function cleanupSuspiciousActivity() {
  const now = new Date();
  const maxAge = 24 * 60 * 60 * 1000; // 24 hours
  
  for (const [key, data] of suspiciousActivity.entries()) {
    if (now.getTime() - data.lastSeen.getTime() > maxAge) {
      suspiciousActivity.delete(key);
    }
  }
}

// Status endpoint for monitoring
export function getFirewallStatus() {
  const recentActivity = [];
  let count = 0;
  for (const [key, data] of suspiciousActivity) {
    if (count >= 10) break;
    recentActivity.push({
      identifier: key,
      count: data.count,
      lastSeen: data.lastSeen
    });
    count++;
  }
  
  return {
    blockedIPs: Array.from(blockedIPs),
    allowedIPs: Array.from(allowedIPs),
    suspiciousActivityCount: suspiciousActivity.size,
    recentActivity
  };
}

// Initialize cleanup interval
setInterval(cleanupSuspiciousActivity, 60 * 60 * 1000); // Run every hour