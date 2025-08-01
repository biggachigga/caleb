# Setting Up Discount Codes with Stripe Integration

Your AgroIntel app is now fully integrated with Stripe's coupon system! This means you can create and manage discount codes directly in Stripe, and they'll work automatically in your app.

## 🎯 How It Works

1. **Create coupons in Stripe Dashboard** → Automatically work in your app
2. **Use admin interface** → Creates coupons in Stripe automatically  
3. **Users enter codes** → App validates with Stripe and applies discount

## 📋 Method 1: Stripe Dashboard (Recommended)

### Step 1: Access Stripe Dashboard
1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Navigate to **Products** → **Coupons**
3. Click **"Create coupon"**

### Step 2: Create Your Coupon
**Required Settings:**
- **ID**: Use UPPERCASE (e.g., "WELCOME25", "FARM30") 
- **Type**: Choose "Percentage" or "Fixed amount"
- **Amount**: Set your discount (e.g., 25% or $5.00)
- **Name**: Description users will see

**Optional Settings:**
- **Duration**: How long discount lasts
  - `Once`: Single use per customer
  - `Forever`: Applies to all future invoices
  - `Repeating`: Applies for set number of months
- **Usage limits**: Max number of redemptions
- **Expiration date**: When coupon expires

### Step 3: Test Your Coupon
1. Go to your app's subscription page
2. Enter the coupon ID (e.g., "WELCOME25")
3. Click "Apply" - discount should appear immediately

## 📱 Method 2: Admin Interface

Visit your admin pages to create coupons that automatically sync with Stripe:

### Simple Creator: `/admin/simple-discount`
- Quick form interface
- Generates Stripe coupons automatically
- Perfect for one-off codes

### Advanced Creator: `/admin/discount-codes`  
- Full featured interface
- Templates for common discounts
- Set expiration dates and usage limits

## 🔧 Method 3: API Integration

Create coupons programmatically:

```bash
curl -X POST http://localhost:5000/api/discount-codes \
  -H "Content-Type: application/json" \
  -d '{
    "code": "NEWUSER20",
    "discountPercent": 20,
    "description": "20% off for new users",
    "expiresAt": "2025-12-31",
    "usageLimit": 100
  }'
```

## 💡 Best Practices

### Coupon Naming
- Use UPPERCASE for consistency
- Keep it short but descriptive
- Examples: `WELCOME25`, `HOLIDAY50`, `FARMER30`

### Discount Types
- **Percentage**: Most flexible (25% off)
- **Fixed Amount**: Good for specific values ($5 off)

### Duration Options
- **Once**: Best for new customer acquisition
- **Forever**: Good for loyalty programs  
- **Repeating**: Great for subscription discounts

## 🚀 Quick Start Examples

### Welcome Discount (25% off, one-time use)
```
ID: WELCOME25
Type: Percentage 
Amount: 25%
Duration: Once
```

### Loyalty Program (15% off forever)
```
ID: LOYAL15
Type: Percentage
Amount: 15% 
Duration: Forever
```

### Limited Time Offer (50% off, expires in 30 days, max 100 uses)
```
ID: FLASH50
Type: Percentage
Amount: 50%
Duration: Once
Expiration: 30 days from now
Max redemptions: 100
```

## 📊 Monitoring & Analytics

In Stripe Dashboard you can track:
- How many times each coupon was used
- Revenue impact of discounts
- Customer acquisition from coupons
- Coupon performance over time

## 🔍 Troubleshooting

**Coupon not working?**
- Check the ID matches exactly (case-sensitive in Stripe)
- Verify coupon is still valid and not expired
- Check usage limits haven't been exceeded

**Error creating coupon?**
- Coupon ID already exists - use a different name
- Invalid percentage (must be 1-100)
- Invalid date format

## ✅ Testing Your Setup

1. Create a test coupon in Stripe Dashboard
2. Go to `/subscription` in your app
3. Enter the coupon code
4. Verify discount appears correctly
5. Check Stripe Dashboard for coupon usage

Your discount system is now fully integrated with Stripe's professional coupon management!