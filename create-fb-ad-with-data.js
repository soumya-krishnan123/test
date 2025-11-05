const https = require('https');
const fs = require('fs');
const path = require('path');
const FormData = require('form-data');

const FB_CONFIG = {
  PAGE_ID: '928289050357173',
  USER_TOKEN: 'EAAcqADCBWH8BPZBYXAmi37WhZBhZA2bV2NwvvHTQD1CnIh5fdDIg3ZBgZB60EtUyYs4ezdJZAxhCk076iPrLLTQhpOZAYqSLSjhkjKTQYYnZBM6ByhKZCv1A1IzxidY0Xjx2CB2goPoZA5GhJyQqoQdZCDUIhh2xgTz4XZCJz2nIGb025g50R2WQAK9XZAN2du1sMNEtIu5i1zvgff83s6gQ6K1sZB8GEF0pUThgbZCS1ea58fajC9dg4BZAR6StILwvPov6NUReHzIat3hnsI2xvAvUmogHZBUAZD',
  AD_ACCOUNT_ID: 'act_582745508250734',
};

// Your ad data
const AD_DATA = {
  fb_logo_img: "1200x300.png", // Path to logo image
  fb_img: "1200x628.png", // Path to main image
  fb_name: "Car Wash Co.",
  fb_caption: "Limited time summer sale!",
  fb_headline: "50% Off Your First Wash",
  fb_button_text: "LEARN_MORE", // Facebook CTA types: LEARN_MORE, SHOP_NOW, SIGN_UP, etc.
  fb_link: "https://www.example.com/carwash",
};

function apiPost(endpoint, data) {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    Object.keys(data).forEach(key => {
      form.append(key, data[key]);
    });

    const options = {
      hostname: 'graph.facebook.com',
      path: `/v18.0/${endpoint}`,
      method: 'POST',
      headers: form.getHeaders(),
    };

    const req = https.request(options, (res) => {
      let responseData = '';
      res.on('data', chunk => responseData += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(responseData));
        } catch (e) {
          reject(new Error(`Failed to parse: ${responseData}`));
        }
      });
    });

    req.on('error', reject);
    form.pipe(req);
  });
}

async function uploadImage(adAccountId, imagePath, imageName) {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append('access_token', FB_CONFIG.USER_TOKEN);
    form.append('filename', imageName);
    form.append('source', fs.createReadStream(imagePath));

    const options = {
      hostname: 'graph.facebook.com',
      path: `/v18.0/${adAccountId}/adimages`,
      method: 'POST',
      headers: form.getHeaders(),
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(new Error(`Failed to parse response: ${data}`));
        }
      });
    });

    req.on('error', reject);
    form.pipe(req);
  });
}

async function createFacebookAdWithCustomData() {
  try {
    console.log('🚀 Creating Facebook Ad with Custom Data\n');
    console.log('📋 Ad Details:');
    console.log(`   Business: ${AD_DATA.fb_name}`);
    console.log(`   Headline: ${AD_DATA.fb_headline}`);
    console.log(`   Caption: ${AD_DATA.fb_caption}`);
    console.log(`   Button: ${AD_DATA.fb_button_text}\n`);

    const timestamp = Date.now();

    // STEP 1: Upload Main Image
    console.log('[1/6] Uploading main image...');
    const mainImagePath = path.join(__dirname, AD_DATA.fb_img);
    const mainImageResult = await uploadImage(
      FB_CONFIG.AD_ACCOUNT_ID,
      mainImagePath,
      AD_DATA.fb_img
    );
    
    if (mainImageResult.error) {
      throw new Error(`Main image upload failed: ${mainImageResult.error.message}`);
    }
    
    const mainImageHash = mainImageResult.images[AD_DATA.fb_img].hash;
    console.log(`✅ Main image: ${mainImageHash}`);

    // STEP 2: Upload Logo Image (optional)
    console.log('\n[2/6] Uploading logo image...');
    let logoImageHash = null;
    try {
      const logoImagePath = path.join(__dirname, AD_DATA.fb_logo_img);
      if (fs.existsSync(logoImagePath)) {
        const logoImageResult = await uploadImage(
          FB_CONFIG.AD_ACCOUNT_ID,
          logoImagePath,
          AD_DATA.fb_logo_img
        );
        logoImageHash = logoImageResult.images[AD_DATA.fb_logo_img].hash;
        console.log(`✅ Logo image: ${logoImageHash}`);
      } else {
        console.log(`⚠️  Logo image not found, skipping...`);
      }
    } catch (err) {
      console.log(`⚠️  Logo upload skipped: ${err.message}`);
    }

    // STEP 3: Create Campaign
    console.log('\n[3/6] Creating campaign...');
    const campaignData = {
      name: `${AD_DATA.fb_name} - Campaign ${timestamp}`,
      objective: 'OUTCOME_TRAFFIC',
      status: 'PAUSED',
      special_ad_categories: '[]',
      is_adset_budget_sharing_enabled: 'false',
      access_token: FB_CONFIG.USER_TOKEN,
    };
    
    const campaign = await apiPost(`${FB_CONFIG.AD_ACCOUNT_ID}/campaigns`, campaignData);
    if (campaign.error) throw new Error(campaign.error.message);
    const campaignId = campaign.id;
    console.log(`✅ Campaign: ${campaignId}`);

    // STEP 4: Create Ad Set
    console.log('\n[4/6] Creating ad set...');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const startTime = tomorrow.toISOString().split('.')[0] + '+0000';
    
    const adSetData = {
      name: `${AD_DATA.fb_name} - Ad Set ${timestamp}`,
      campaign_id: campaignId,
      daily_budget: 10000, // ₹100/day
      billing_event: 'IMPRESSIONS',
      optimization_goal: 'LINK_CLICKS',
      bid_amount: 1000,
      targeting: JSON.stringify({
        geo_locations: { countries: ['US'] }, // United States
        age_min: 18,
        age_max: 65,
      }),
      status: 'PAUSED',
      start_time: startTime,
      access_token: FB_CONFIG.USER_TOKEN,
    };
    
    const adSet = await apiPost(`${FB_CONFIG.AD_ACCOUNT_ID}/adsets`, adSetData);
    if (adSet.error) throw new Error(adSet.error.message);
    const adSetId = adSet.id;
    console.log(`✅ Ad Set: ${adSetId}`);

    // STEP 5: Create Ad Creative with Custom Data
    console.log('\n[5/6] Creating ad creative...');
    
    const linkData = {
      image_hash: mainImageHash,
      link: AD_DATA.fb_link,
      message: AD_DATA.fb_caption,
      name: AD_DATA.fb_headline,
      call_to_action: {
        type: AD_DATA.fb_button_text,
      },
    };

    // Note: Logo image uploaded but not used in link_data (only main image is used)

    const creativeData = {
      name: `${AD_DATA.fb_name} - Creative ${timestamp}`,
      object_story_spec: JSON.stringify({
        page_id: FB_CONFIG.PAGE_ID,
        link_data: linkData,
      }),
      access_token: FB_CONFIG.USER_TOKEN,
    };
    
    const creative = await apiPost(`${FB_CONFIG.AD_ACCOUNT_ID}/adcreatives`, creativeData);
    console.log('Creative response:', JSON.stringify(creative, null, 2));
    
    if (creative.error) {
      console.log(`\n⚠️  Creative creation blocked`);
      console.log(`   Error: ${creative.error.error_user_msg || creative.error.message}`);
      console.log(`\n📝 Successfully created:`);
      console.log(`   ✅ Campaign (ID: ${campaignId})`);
      console.log(`   ✅ Ad Set (ID: ${adSetId})`);
      console.log(`   ✅ Main Image (Hash: ${mainImageHash})`);
      if (logoImageHash) {
        console.log(`   ✅ Logo Image (Hash: ${logoImageHash})`);
      }
      console.log(`\n💡 Your ad data is ready:`);
      console.log(`   Business: ${AD_DATA.fb_name}`);
      console.log(`   Headline: ${AD_DATA.fb_headline}`);
      console.log(`   Caption: ${AD_DATA.fb_caption}`);
      console.log(`   Button: ${AD_DATA.fb_button_text}`);
      console.log(`\n   To complete: Switch app to Live mode or create ad manually in Ads Manager`);
      return;
    }
    
    const creativeId = creative.id;
    console.log(`✅ Creative: ${creativeId}`);

    // STEP 6: Create Ad
    console.log('\n[6/6] Creating ad...');
    const adData = {
      name: `${AD_DATA.fb_name} - ${AD_DATA.fb_headline}`,
      adset_id: adSetId,
      creative: JSON.stringify({ creative_id: creativeId }),
      status: 'PAUSED',
      access_token: FB_CONFIG.USER_TOKEN,
    };
    
    const ad = await apiPost(`${FB_CONFIG.AD_ACCOUNT_ID}/ads`, adData);
    if (ad.error) throw new Error(ad.error.message);
    const adId = ad.id;
    console.log(`✅ Ad: ${adId}`);

    console.log('\n🎉 SUCCESS! Complete Facebook ad created!\n');
    console.log('📋 Summary:');
    console.log(`   Campaign: ${campaignId}`);
    console.log(`   Ad Set: ${adSetId}`);
    console.log(`   Creative: ${creativeId}`);
    console.log(`   Ad: ${adId}`);
    console.log(`   Main Image: ${mainImageHash}`);
    if (logoImageHash) {
      console.log(`   Logo Image: ${logoImageHash}`);
    }
    console.log(`\n   Business: ${AD_DATA.fb_name}`);
    console.log(`   Headline: "${AD_DATA.fb_headline}"`);
    console.log(`   Caption: "${AD_DATA.fb_caption}"`);
    console.log(`   Button: ${AD_DATA.fb_button_text}`);
    console.log('\n⚠️  All components are PAUSED');
    console.log('📱 View: https://business.facebook.com/adsmanager/manage/campaigns');
    console.log('\n✅ DONE!\n');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
  }
}

createFacebookAdWithCustomData();

