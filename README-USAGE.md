# 🚀 Google & Facebook Ads Automation - Usage Guide

## 📁 Files Overview

### **Creating Ads:**
1. **`final.js`** - Create Google Display Ads with images ✅
2. **`create-fb-ad-with-data.js`** - Create Facebook Ads with custom data ✅

### **Getting Stats:**
3. **`get-google-ads-stats.js`** - Fetch Google Ads performance metrics ✅
4. **`get-facebook-ads-stats.js`** - Fetch Facebook Ads performance metrics ✅

---

## 🎯 Create Google Ad with Image

```bash
node final.js
```

**What it creates:**
- ✅ Campaign Budget ($10/day)
- ✅ Display Campaign (targeting US)
- ✅ Ad Group
- ✅ Uploads images (1200x628 landscape, 1200x1200 square)
- ✅ Creates Responsive Display Ad

**Status:** Campaign starts PAUSED for safety

---

## 🎯 Create Facebook Ad with Custom Data

```bash
node create-fb-ad-with-data.js
```

**Your Ad Data:**
```javascript
const AD_DATA = {
  fb_logo_img: "1200x300.png",
  fb_img: "1200x628.png",
  fb_name: "Car Wash Co.",
  fb_caption: "Limited time summer sale!",
  fb_headline: "50% Off Your First Wash",
  fb_button_text: "LEARN_MORE",
  fb_link: "https://www.example.com/carwash",
};
```

**What it creates:**
- ✅ Campaign (targeting US)
- ✅ Ad Set (₹100/day budget)
- ✅ Uploads main image and logo
- ⚠️  Creative/Ad requires app in Live mode

**Status:** All components PAUSED

---

## 📊 Get Google Ads Stats

```bash
node get-google-ads-stats.js
```

**Metrics Fetched:**
- 📈 Impressions
- 👆 Clicks
- 💰 Cost
- 🎯 Conversions
- 📊 CTR (Click-Through Rate)
- 💵 Average CPC (Cost Per Click)

**Shows:**
- Campaign performance
- Ad Group performance
- Individual ad performance
- Overall account summary

---

## 📊 Get Facebook Ads Stats

```bash
node get-facebook-ads-stats.js
```

**Metrics Fetched:**
- 📈 Impressions
- 👆 Clicks
- 💰 Spend
- 📊 CTR
- 💵 CPC
- 🎯 Conversions

**Shows:**
- Campaign performance
- Ad Set performance
- Individual ad performance
- Account overview

---

## 🌍 Targeting

Both platforms now target: **United States (US)**

### To Change Targeting:

**Google Ads (final.js):**
```javascript
geo_target_constants: ["geoTargetConstants/2840"], // US
// Change to:
// 2356 = India
// 2826 = United Kingdom
// 2124 = Canada
```

**Facebook Ads (create-fb-ad-with-data.js):**
```javascript
geo_locations: { countries: ['US'] }
// Change to: 'IN', 'GB', 'CA', etc.
```

---

## 💰 Budget Configuration

**Google Ads:**
```javascript
amount_micros: 10000000  // $10/day
```

**Facebook Ads:**
```javascript
daily_budget: 10000  // ₹100/day in paise
```

---

## 🔑 Required Credentials

### Google Ads (`.env` file):
```
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_secret
GOOGLE_DEVELOPER_TOKEN=your_dev_token
GOOGLE_REFRESH_TOKEN=your_refresh_token
GOOGLE_MCC_ID=your_mcc_id
GOOGLE_CUSTOMER_ID=your_customer_id
```

### Facebook Ads (in script files):
```javascript
PAGE_ID: 'your_page_id'
USER_TOKEN: 'your_access_token'
AD_ACCOUNT_ID: 'act_your_account_id'
```

---

## ⚠️ Important Notes

### Google Ads:
- ✅ **Fully working** - Creates complete ads
- Campaign starts PAUSED - enable in Google Ads Manager
- Images must be PNG/JPG (1200x628 for landscape, 1200x1200 for square)

### Facebook Ads:
- ✅ Campaign, Ad Set, Images work in dev mode
- ❌ Creative/Ad requires app in **Live mode**
- All components start PAUSED
- Access tokens expire (get new token when needed)

---

## 🛠️ Troubleshooting

### "Access token expired" (Facebook):
1. Go to: https://developers.facebook.com/tools/explorer/
2. Generate new token with `ads_management` permission
3. Update token in script

### "App in development mode" (Facebook):
- Switch app to Live mode for full ad creation
- OR manually complete ad in Ads Manager

### No stats showing:
- Campaigns are PAUSED (no impressions yet)
- Enable campaigns in respective dashboards
- Wait 24-48 hours for stats to populate

---

## 📱 View Your Ads

**Google Ads:**
https://ads.google.com

**Facebook Ads:**
https://business.facebook.com/adsmanager/manage/campaigns

---

## ✅ Quick Start

1. **Create Google Ad:**
   ```bash
   node final.js
   ```

2. **Create Facebook Ad:**
   ```bash
   node create-fb-ad-with-data.js
   ```

3. **Check Google Stats:**
   ```bash
   node get-google-ads-stats.js
   ```

4. **Check Facebook Stats:**
   ```bash
   node get-facebook-ads-stats.js
   ```

---

## 🎉 You're All Set!

Your ad automation scripts are ready. Customize the ad data, run the scripts, and monitor performance! 🚀

