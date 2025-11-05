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

async function uploadImageToPage(pageId, imagePath) {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append('access_token', FB_CONFIG.USER_TOKEN);
    form.append('source', fs.createReadStream(imagePath));
    form.append('published', 'true'); // Published photo (works in dev mode)
    form.append('message', 'Premium Car Wash Service - Professional & Affordable');

    const options = {
      hostname: 'graph.facebook.com',
      path: `/v18.0/${pageId}/photos`,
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

async function uploadImageToAdAccount(adAccountId, imagePath) {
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

async function createFacebookAdDevMode() {
  try {
    console.log('🚀 Creating Facebook Ad (Development Mode Compatible)\n');
    const timestamp = Date.now();

    // STEP 1: Upload Image to Ad Account
    console.log('[1/6] Uploading image to ad account...');
    const imageResult = await uploadImageToAdAccount(
      FB_CONFIG.AD_ACCOUNT_ID,
      path.join(__dirname, '1200x628.png')
    );
    
    if (imageResult.error) {
      throw new Error(`Image upload failed: ${imageResult.error.message}`);
    }
    
    const imageHash = imageResult.images['1200x628.png'].hash;
    console.log(`✅ Image uploaded: ${imageHash}`);

    // STEP 2: Create Campaign
    console.log('\n[2/6] Creating campaign...');
    const campaignData = {
      name: `Car Wash Test ${timestamp}`,
      objective: 'OUTCOME_TRAFFIC',
      status: 'PAUSED',
      special_ad_categories: '[]',
      is_adset_budget_sharing_enabled: 'false',
      access_token: FB_CONFIG.USER_TOKEN,
    };
    
    const campaign = await apiPost(`${FB_CONFIG.AD_ACCOUNT_ID}/campaigns`, campaignData);
    if (campaign.error) throw new Error(campaign.error.message);
    const campaignId = campaign.id;
    console.log(`✅ Campaign created: ${campaignId}`);

    // STEP 3: Create Ad Set
    console.log('\n[3/6] Creating ad set...');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const startTime = tomorrow.toISOString().split('.')[0] + '+0000';
    
    const adSetData = {
      name: `Test Ad Set ${timestamp}`,
      campaign_id: campaignId,
      daily_budget: 10000, // ₹100/day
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
    console.log(`✅ Ad set created: ${adSetId}`);

    // STEP 4: Create Page Post with Image (this works in dev mode!)
    console.log('\n[4/6] Creating page post with image...');
    const postData = {
      message: 'Premium Car Wash Service! Get your car washed by experts. Fast, affordable, and convenient. Book now!',
      link: 'https://www.example.com/carwash',
      access_token: FB_CONFIG.USER_TOKEN,
    };
    
    // Upload photo to page and create post
    const photoResult = await uploadImageToPage(
      FB_CONFIG.PAGE_ID,
      path.join(__dirname, '1200x628.png')
    );
    
    if (photoResult.error) {
      throw new Error(`Photo upload failed: ${photoResult.error.message}`);
    }
    
    const photoId = photoResult.id;
    console.log(`✅ Photo uploaded to page: ${photoId}`);

    // STEP 5: Create Ad Creative using page post
    console.log('\n[5/6] Creating ad creative from page post...');
    const creativeData = {
      name: `Test Creative ${timestamp}`,
      object_story_id: photoId, // Use the photo post ID
      access_token: FB_CONFIG.USER_TOKEN,
    };
    
    const creative = await apiPost(`${FB_CONFIG.AD_ACCOUNT_ID}/adcreatives`, creativeData);
    if (creative.error) {
      console.log('Creative error:', JSON.stringify(creative.error, null, 2));
      throw new Error(creative.error.message);
    }
    const creativeId = creative.id;
    console.log(`✅ Ad creative created: ${creativeId}`);

    // STEP 6: Create Ad
    console.log('\n[6/6] Creating ad...');
    const adData = {
      name: `Test Ad ${timestamp}`,
      adset_id: adSetId,
      creative: JSON.stringify({ creative_id: creativeId }),
      status: 'PAUSED',
      access_token: FB_CONFIG.USER_TOKEN,
    };
    
    const ad = await apiPost(`${FB_CONFIG.AD_ACCOUNT_ID}/ads`, adData);
    if (ad.error) throw new Error(ad.error.message);
    const adId = ad.id;
    console.log(`✅ Ad created: ${adId}`);

    console.log('\n🎉 SUCCESS! Facebook Ad created in Development Mode!\n');
    console.log('📋 Summary:');
    console.log(`   Campaign ID: ${campaignId}`);
    console.log(`   Ad Set ID: ${adSetId}`);
    console.log(`   Page Post ID: ${photoId}`);
    console.log(`   Creative ID: ${creativeId}`);
    console.log(`   Ad ID: ${adId}`);
    console.log(`   Image Hash: ${imageHash}`);
    console.log('\n⚠️  All components are PAUSED for testing.');
    console.log('📱 View at: https://business.facebook.com/adsmanager/manage/campaigns');
    console.log('\n✅ DONE!\n');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.response) {
      console.error('Response:', error.response);
    }
  }
}

createFacebookAdDevMode();

