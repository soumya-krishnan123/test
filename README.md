# Google Ads Creator with Image

This Node.js script creates a complete Google Display Ad campaign with images using the Google Ads API.

## Features

- ✅ Creates a Display Campaign
- ✅ Creates an Ad Group
- ✅ Uploads image assets
- ✅ Creates Responsive Display Ads with images
- ✅ Configurable budget and bidding strategy

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Add your ad image (optional):**
   - Place your ad image as `sample-ad-image.jpg` in this directory
   - Recommended size: 1200x628 pixels
   - Or the script will use a placeholder image URL

3. **Update the ad details:**
   - Edit `gads.js` and update:
     - `final_urls`: Your actual landing page URL
     - Headlines and descriptions
     - Business name
     - Budget settings

## Run

```bash
npm start
```

or

```bash
node gads.js
```

## What It Creates

1. **Campaign Budget**: $10/day (configurable)
2. **Display Campaign**: Targeting content network
3. **Ad Group**: With $1 CPC bid
4. **Image Asset**: Uploaded from file or URL
5. **Responsive Display Ad**: With image, headlines, and descriptions

## Important Notes

- Campaign starts in **PAUSED** status for safety
- Review and enable it in your Google Ads dashboard
- Replace placeholder URLs with your actual website
- Customize headlines, descriptions, and business name
- Image requirements:
  - Format: JPG, PNG, or GIF
  - Min size: 600x314 pixels
  - Max size: 5MB
  - Recommended: 1200x628 pixels

## Ad Customization

Edit the `createResponsiveDisplayAd` function to customize:
- Headlines (min 1, max 5)
- Long headline
- Descriptions (min 1, max 5)
- Business name
- Call to action type
- Final URL (landing page)

## Troubleshooting

- Make sure your Google Ads account is properly set up
- Verify your credentials in the `.env` file
- Check that you have API access enabled
- Ensure billing is set up in your Google Ads account

