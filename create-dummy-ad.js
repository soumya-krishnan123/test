const https = require('https');
const fs = require('fs');
const path = require('path');
const FormData = require('form-data');

const FB_CONFIG = {
  PAGE_ID: '928289050357173',
  USER_TOKEN: 'EAAcqADCBWH8BP9BXCypIFPnO24ouUXUiYfguWrjrWIBYJSzD8otgKKwI75qU1WtUegiFLZA5ZApdi4rEjHZAS1VfTc7IQbsHQvhrBde7E6gSijF7W9UgdDjgEkfkfAXZAJXlT0JYywFMUBK3UpuaXgBYnK1Q3mGWmxCj9AjzU1DVBgVMSqoneJJkODhO6ZACZCcCy4JrPSo55DGDJiJMsLf2tNaJRwol55ZAOahAxlwlDCiC8WCUqT03v05pZCZCnKG1RrxIQd7yACj2EauQJrwZCKxZBo3DEnhHJZAx9AZDZD',
  AD_ACCOUNT_ID: 'act_582745508250734',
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

async function uploadImage(adAccountId, imagePath) {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append('access_token', FB_CONFIG.USER_TOKEN);
    form.append('filename', path.basename(imagePath));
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

async function createDummyAd() {
  try {
    console.log('🚀 Creating Dummy Facebook Ad for Testing\n');
    const timestamp = Date.now();

    // STEP 1: Upload Image
    console.log('[1/5] Uploading test image...');
    const imageResult = await uploadImage(
      FB_CONFIG.AD_ACCOUNT_ID,
      path.join(__dirname, '1200x628.png')
    );
    
    if (imageResult.error) {
      throw new Error(`Image upload failed: ${imageResult.error.message}`);
    }
    
    const imageHash = imageResult.images['1200x628.png'].hash;
    console.log(`✅ Image uploaded: ${imageHash}`);

    // STEP 2: Create Campaign
    console.log('\n[2/5] Creating dummy campaign...');
    const campaignData = {
      name: `DUMMY Test Campaign ${timestamp}`,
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

    // STEP 3: Create Ad Set
    console.log('\n[3/5] Creating dummy ad set...');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const startTime = tomorrow.toISOString().split('.')[0] + '+0000';
    
    const adSetData = {
      name: `DUMMY Test Ad Set ${timestamp}`,
      campaign_id: campaignId,
      daily_budget: 10000,
      billing_event: 'IMPRESSIONS',
      optimization_goal: 'LINK_CLICKS',
      bid_amount: 1000,
      targeting: JSON.stringify({
        geo_locations: { countries: ['IN'] },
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

    // STEP 4: Try Simple Creative (Dev Mode Compatible)
    console.log('\n[4/5] Attempting to create dummy ad creative...');
    
    // Try with minimal creative data
    const creativeData = {
      name: `DUMMY Creative ${timestamp}`,
      degrees_of_freedom_spec: JSON.stringify({
        creative_features_spec: {
          standard_enhancements: {
            enroll_status: 'OPT_OUT'
          }
        }
      }),
      object_story_spec: JSON.stringify({
        page_id: FB_CONFIG.PAGE_ID,
        link_data: {
          image_hash: imageHash,
          link: 'https://www.example.com',
          message: 'Dummy test ad for development',
        },
      }),
      access_token: FB_CONFIG.USER_TOKEN,
    };
    
    const creative = await apiPost(`${FB_CONFIG.AD_ACCOUNT_ID}/adcreatives`, creativeData);
    console.log('Creative response:', JSON.stringify(creative, null, 2));
    
    if (creative.error) {
      console.log(`\n⚠️  Creative creation blocked (expected in dev mode)`);
      console.log(`   Error: ${creative.error.error_user_msg || creative.error.message}`);
      console.log(`\n📝 Successfully created:`);
      console.log(`   ✅ Campaign (ID: ${campaignId})`);
      console.log(`   ✅ Ad Set (ID: ${adSetId})`);
      console.log(`   ✅ Image (Hash: ${imageHash})`);
      console.log(`\n💡 To complete the ad:`);
      console.log(`   1. Switch app to Live mode, OR`);
      console.log(`   2. Manually create ad in Ads Manager using these resources`);
      return;
    }
    
    const creativeId = creative.id;
    console.log(`✅ Creative: ${creativeId}`);

    // STEP 5: Create Ad
    console.log('\n[5/5] Creating dummy ad...');
    const adData = {
      name: `DUMMY Test Ad ${timestamp}`,
      adset_id: adSetId,
      creative: JSON.stringify({ creative_id: creativeId }),
      status: 'PAUSED',
      access_token: FB_CONFIG.USER_TOKEN,
    };
    
    const ad = await apiPost(`${FB_CONFIG.AD_ACCOUNT_ID}/ads`, adData);
    if (ad.error) throw new Error(ad.error.message);
    const adId = ad.id;
    console.log(`✅ Ad: ${adId}`);

    console.log('\n🎉 SUCCESS! Complete dummy ad created!\n');
    console.log('📋 Summary:');
    console.log(`   Campaign: ${campaignId}`);
    console.log(`   Ad Set: ${adSetId}`);
    console.log(`   Creative: ${creativeId}`);
    console.log(`   Ad: ${adId}`);
    console.log(`   Image: ${imageHash}`);
    console.log('\n⚠️  All components are PAUSED (dummy/test mode)');
    console.log('📱 View: https://business.facebook.com/adsmanager/manage/campaigns');
    console.log('\n✅ DONE!\n');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
  }
}

createDummyAd();

