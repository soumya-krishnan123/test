const bizSdk = require('facebook-nodejs-business-sdk');
const fs = require('fs');
const path = require('path');

// Facebook credentials
const FB_CONFIG = {
  PAGE_ID: '928289050357173',
  APP_ID: '2156324358226654',
  USER_TOKEN: 'EAAcqADCBWH8BP9BXCypIFPnO24ouUXUiYfguWrjrWIBYJSzD8otgKKwI75qU1WtUegiFLZA5ZApdi4rEjHZAS1VfTc7IQbsHQvhrBde7E6gSijF7W9UgdDjgEkfkfAXZAJXlT0JYywFMUBK3UpuaXgBYnK1Q3mGWmxCj9AjzU1DVBgVMSqoneJJkODhO6ZACZCcCy4JrPSo55DGDJiJMsLf2tNaJRwol55ZAOahAxlwlDCiC8WCUqT03v05pZCZCnKG1RrxIQd7yACj2EauQJrwZCKxZBo3DEnhHJZAx9AZDZD',
  AD_ACCOUNT_ID: 'act_582745508250734', // Use John Marsh account
};

// Initialize Facebook API
const access_token = FB_CONFIG.USER_TOKEN;
const api = bizSdk.FacebookAdsApi.init(access_token);
const AdAccount = bizSdk.AdAccount;
const Campaign = bizSdk.Campaign;
const AdSet = bizSdk.AdSet;
const AdCreative = bizSdk.AdCreative;
const Ad = bizSdk.Ad;
const AdImage = bizSdk.AdImage;

async function createFacebookAdWithImage() {
  try {
    console.log('🚀 Creating Facebook Ad with Image\n');
    
    const account = new AdAccount(FB_CONFIG.AD_ACCOUNT_ID);
    const timestamp = Date.now();

    // STEP 1: Upload Images
    console.log('[1/5] Uploading images...');
    
    // Upload landscape image
    const landscapeImagePath = path.join(__dirname, '1200x628.png');
    const landscapeImageData = fs.readFileSync(landscapeImagePath);
    
    const landscapeResult = await account.createAdImage(
      [],
      {
        bytes: landscapeImageData,
        filename: '1200x628.png',
      }
    );
    const landscapeHash = landscapeResult._data.hash || landscapeResult.hash;
    console.log(`✅ Landscape image uploaded: ${landscapeHash}`);
    
    // Upload square image
    const squareImagePath = path.join(__dirname, '1200x1200.png');
    const squareImageData = fs.readFileSync(squareImagePath);
    
    const squareResult = await account.createAdImage(
      [],
      {
        bytes: squareImageData,
        filename: '1200x1200.png',
      }
    );
    const squareHash = squareResult._data.hash || squareResult.hash;
    console.log(`✅ Square image uploaded: ${squareHash}`);

    // STEP 2: Create Campaign
    console.log('\n[2/5] Creating campaign...');
    const campaignParams = {
      name: `Car Wash Campaign ${timestamp}`,
      objective: 'OUTCOME_TRAFFIC',
      status: 'PAUSED',
      special_ad_categories: [],
    };
    
    const campaign = await account.createCampaign([], campaignParams);
    const campaignId = campaign.id;
    console.log(`✅ Campaign created: ${campaignId}`);

    // STEP 3: Create Ad Set
    console.log('\n[3/5] Creating ad set...');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const startTime = tomorrow.toISOString().split('.')[0] + '+0000';
    
    const adSetParams = {
      name: `Car Wash Ad Set ${timestamp}`,
      campaign_id: campaignId,
      daily_budget: 1000, // $10.00 in cents
      billing_event: 'IMPRESSIONS',
      optimization_goal: 'LINK_CLICKS',
      bid_amount: 100, // $1.00 in cents
      targeting: {
        geo_locations: {
          countries: ['IN'], // India
        },
        age_min: 18,
        age_max: 65,
      },
      status: 'PAUSED',
      start_time: startTime,
    };
    
    const adSet = await account.createAdSet([], adSetParams);
    const adSetId = adSet.id;
    console.log(`✅ Ad set created: ${adSetId}`);

    // STEP 4: Create Ad Creative
    console.log('\n[4/5] Creating ad creative...');
    const creativeParams = {
      name: `Car Wash Creative ${timestamp}`,
      object_story_spec: {
        page_id: FB_CONFIG.PAGE_ID,
        link_data: {
          image_hash: landscapeHash, // Use landscape image
          link: 'https://www.example.com/carwash',
          message: 'Get your car washed by experts! Premium service with eco-friendly products. Fast, affordable, and convenient. Book now!',
          name: 'Premium Car Wash Service',
          description: 'Professional car wash and detailing',
          call_to_action: {
            type: 'LEARN_MORE',
          },
        },
      },
    };
    
    const creative = await account.createAdCreative([], creativeParams);
    const creativeId = creative.id;
    console.log(`✅ Ad creative created: ${creativeId}`);

    // STEP 5: Create Ad
    console.log('\n[5/5] Creating ad...');
    const adParams = {
      name: `Car Wash Ad ${timestamp}`,
      adset_id: adSetId,
      creative: {
        creative_id: creativeId,
      },
      status: 'PAUSED',
    };
    
    const ad = await account.createAd([], adParams);
    const adId = ad.id;
    console.log(`✅ Ad created: ${adId}`);

    console.log('\n🎉 SUCCESS! Facebook Ad with image created!\n');
    console.log('📋 Summary:');
    console.log(`   Campaign ID: ${campaignId}`);
    console.log(`   Ad Set ID: ${adSetId}`);
    console.log(`   Creative ID: ${creativeId}`);
    console.log(`   Ad ID: ${adId}`);
    console.log(`   Landscape Image Hash: ${landscapeHash}`);
    console.log(`   Square Image Hash: ${squareHash}`);
    console.log('\n⚠️  Campaign and Ad are PAUSED. Enable them in Facebook Ads Manager.');
    console.log('📱 View at: https://business.facebook.com/adsmanager/manage/campaigns');
    console.log('\n✅ DONE!\n');

  } catch (error) {
    console.error('\n❌ Error creating Facebook Ad:', error.message);
    if (error.response && error.response.error) {
      console.error('\nFacebook API Error:');
      console.error('  Message:', error.response.error.message);
      console.error('  Type:', error.response.error.type);
      console.error('  Code:', error.response.error.code);
      if (error.response.error.error_subcode) {
        console.error('  Subcode:', error.response.error.error_subcode);
      }
      if (error.response.error.error_user_title) {
        console.error('  Title:', error.response.error.error_user_title);
      }
      if (error.response.error.error_user_msg) {
        console.error('  User Message:', error.response.error.error_user_msg);
      }
    }
  }
}

createFacebookAdWithImage();

