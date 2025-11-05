const https = require('https');
const fs = require('fs');
const path = require('path');
const FormData = require('form-data');

const FB_CONFIG = {
  PAGE_ID: '928289050357173',
  USER_TOKEN: 'EAAcqADCBWH8BP9BXCypIFPnO24ouUXUiYfguWrjrWIBYJSzD8otgKKwI75qU1WtUegiFLZA5ZApdi4rEjHZAS1VfTc7IQbsHQvhrBde7E6gSijF7W9UgdDjgEkfkfAXZAJXlT0JYywFMUBK3UpuaXgBYnK1Q3mGWmxCj9AjzU1DVBgVMSqoneJJkODhO6ZACZCcCy4JrPSo55DGDJiJMsLf2tNaJRwol55ZAOahAxlwlDCiC8WCUqT03v05pZCZCnKG1RrxIQd7yACj2EauQJrwZCKxZBo3DEnhHJZAx9AZDZD',
  AD_ACCOUNT_ID: 'act_582745508250734',
};

function apiCall(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
      res.on('error', reject);
    }).on('error', reject);
  });
}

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

async function createFacebookAd() {
  try {
    console.log('🚀 Creating Facebook Ad with Image\n');
    const timestamp = Date.now();

    // STEP 1: Upload Images
    console.log('[1/5] Uploading landscape image...');
    const landscapeResult = await uploadImage(
      FB_CONFIG.AD_ACCOUNT_ID,
      path.join(__dirname, '1200x628.png')
    );
    
    if (landscapeResult.error) {
      throw new Error(`Image upload failed: ${landscapeResult.error.message}`);
    }
    
    const landscapeHash = landscapeResult.images['1200x628.png'].hash;
    console.log(`✅ Landscape image uploaded: ${landscapeHash}`);

    console.log('\n[2/5] Uploading square image...');
    const squareResult = await uploadImage(
      FB_CONFIG.AD_ACCOUNT_ID,
      path.join(__dirname, '1200x1200.png')
    );
    
    if (squareResult.error) {
      throw new Error(`Image upload failed: ${squareResult.error.message}`);
    }
    
    const squareHash = squareResult.images['1200x1200.png'].hash;
    console.log(`✅ Square image uploaded: ${squareHash}`);

    // STEP 2: Create Campaign
    console.log('\n[3/5] Creating campaign...');
    const campaignData = {
      name: `Car Wash Campaign ${timestamp}`,
      objective: 'OUTCOME_TRAFFIC',
      status: 'PAUSED',
      special_ad_categories: '[]',
      is_adset_budget_sharing_enabled: 'false',
      access_token: FB_CONFIG.USER_TOKEN,
    };
    
    const campaign = await apiPost(`${FB_CONFIG.AD_ACCOUNT_ID}/campaigns`, campaignData);
    console.log('Campaign response:', JSON.stringify(campaign, null, 2));
    if (campaign.error) throw new Error(campaign.error.message);
    const campaignId = campaign.id;
    console.log(`✅ Campaign created: ${campaignId}`);

    // STEP 3: Create Ad Set
    console.log('\n[4/5] Creating ad set...');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const startTime = tomorrow.toISOString().split('.')[0] + '+0000';
    
    const adSetData = {
      name: `Car Wash Ad Set ${timestamp}`,
      campaign_id: campaignId,
      daily_budget: 10000, // ₹100/day in paise
      billing_event: 'IMPRESSIONS',
      optimization_goal: 'LINK_CLICKS',
      bid_amount: 1000, // ₹10 bid cap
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
    console.log('Ad set response:', JSON.stringify(adSet, null, 2));
    if (adSet.error) throw new Error(adSet.error.message);
    console.log(`✅ Ad set created: ${adSet.id}`);

    // STEP 4: Create Ad Creative
    console.log('\n[5/5] Creating ad creative and ad...');
    const creativeData = {
      name: `Car Wash Creative ${timestamp}`,
      object_story_spec: JSON.stringify({
        page_id: FB_CONFIG.PAGE_ID,
        link_data: {
          image_hash: landscapeHash,
          link: 'https://www.example.com/carwash',
          message: 'Get your car washed by experts! Premium service with eco-friendly products.',
          name: 'Premium Car Wash Service',
          description: 'Fast, affordable, and convenient',
          call_to_action: {
            type: 'LEARN_MORE',
          },
        },
      }),
      access_token: FB_CONFIG.USER_TOKEN,
    };
    
    const creative = await apiPost(`${FB_CONFIG.AD_ACCOUNT_ID}/adcreatives`, creativeData);
    console.log('Creative response:', JSON.stringify(creative, null, 2));
    if (creative.error) throw new Error(creative.error.message);
    console.log(`✅ Ad creative created: ${creative.id}`);

    // STEP 5: Create Ad
    const adData = {
      name: `Car Wash Ad ${timestamp}`,
      adset_id: adSet.id,
      creative: JSON.stringify({ creative_id: creative.id }),
      status: 'PAUSED',
      access_token: FB_CONFIG.USER_TOKEN,
    };
    
    const ad = await apiPost(`${FB_CONFIG.AD_ACCOUNT_ID}/ads`, adData);
    if (ad.error) throw new Error(ad.error.message);
    console.log(`✅ Ad created: ${ad.id}`);

    console.log('\n🎉 SUCCESS! Facebook Ad with image created!\n');
    console.log('📋 Summary:');
    console.log(`   Campaign ID: ${campaign.id}`);
    console.log(`   Ad Set ID: ${adSet.id}`);
    console.log(`   Creative ID: ${creative.id}`);
    console.log(`   Ad ID: ${ad.id}`);
    console.log(`   Landscape Image Hash: ${landscapeHash}`);
    console.log(`   Square Image Hash: ${squareHash}`);
    console.log('\n⚠️  Campaign and Ad are PAUSED. Enable them in Facebook Ads Manager.');
    console.log('📱 View at: https://business.facebook.com/adsmanager/manage/campaigns');
    console.log('\n✅ DONE!\n');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.response) {
      console.error('Response:', error.response);
    }
  }
}

createFacebookAd();

