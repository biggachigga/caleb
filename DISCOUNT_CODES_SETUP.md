# Setting Up Your Own Discount Codes

## Quick Setup Options

### Option 1: Simple Method (Hardcoded)
Edit the discount validation in `server/routes.ts` around line 485:

```javascript
// Add your custom codes here
if (upperCode === 'YOURCODE25') {
  return res.json({
    code: 'YOURCODE25',
    discountPercent: 25,
    description: '25% off special promotion',
    valid: true
  });
}

if (upperCode === 'LAUNCH50') {
  return res.json({
    code: 'LAUNCH50',
    discountPercent: 50,
    description: '50% off launch special',
    valid: true
  });
}
```

### Option 2: Admin Interface
Visit: `http://localhost:5000/admin/discount-codes`

Features:
- Create new codes with custom percentages
- Set expiration dates
- Set usage limits
- Quick templates (Launch, Holiday, Farmer specials)

### Option 3: API Method
Use the REST API to create codes:

```bash
curl -X POST http://localhost:5000/api/discount-codes \
  -H "Content-Type: application/json" \
  -d '{
    "code": "NEWUSER25",
    "discountPercent": 25,
    "description": "25% off for new users",
    "expiresAt": "2025-12-31",
    "usageLimit": 100
  }'
```

## Current Active Codes
- **SAVE20**: 20% off premium subscription
- **FARM30**: 30% off for farmers

## Code Requirements
- **Code**: 3-20 characters, automatically converted to uppercase
- **Discount**: 1-100% off
- **Description**: Brief explanation of the offer
- **Expiration** (optional): Date when code expires
- **Usage Limit** (optional): Maximum number of uses

## How Users Apply Codes
1. Go to Premium subscription page (`/subscription`)
2. Enter code in the "Have a discount code?" field
3. Click "Apply" or press Enter
4. Discounted price shows immediately
5. Discount applies during checkout

## Testing Your Codes
1. Create a new code using any method above
2. Go to `/subscription` page
3. Test the code in the discount field
4. Verify the discount shows correctly
5. Check the console logs for debugging

## Implementation Notes
- Codes are case-insensitive
- Currently using fallback system due to database permissions
- For production: implement proper database storage
- Admin interface at `/admin/discount-codes` for easy management

## Quick Start
The fastest way is to edit `server/routes.ts` and add your codes in the validation section, then restart the server with the workflow.