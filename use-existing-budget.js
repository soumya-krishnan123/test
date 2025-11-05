require('dotenv').config();
const { GoogleAdsApi, enums } = require('google-ads-api');
const fs = require('fs');

const client = new GoogleAdsApi({
  client_id: process.env.GOOGLE_CLIENT_ID,
  client_secret: process.env.GOOGLE_CLIENT_SECRET,
  developer_token: process.env.GOOGLE_DEVELOPER_TOKEN,
  http_options: { useHttp: true },
});

async function createAdWithExistingBudget() {
  const customerId = process.env.GOOGLE_CUSTOMER_ID;
  const mccId = process.env.GOOGLE_MCC_ID;

  const customer = client.Customer({
    customer_id: customerId,
    login_customer_id: mccId,
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
  });

  try {
    console.log('🚀 Creating Google Display Ad with Image\n');

    // Step 1: Find an existing budget
    console.log('1. Finding existing budget...');
    const budgets = await customer.query(`
      SELECT campaign_budget.id, campaign_budget.resource_name, campaign_budget.name
      FROM campaign_budget
      LIMIT 1
    `);
    
    const budgetResourceName = budgets[0].campaign_budget.resource_name;
    console.log(`✅ Using budget: ${budgetResourceName}`);

    const ts = Date.now();

    // Step 2: Create Campaign
    console.log('\n2. Creating campaign...');
    const today = new Date();
    const startDate = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;
    
    const [camp] = await customer.campaigns.create([{
      create: {
        name: `CarWashAd_${ts}`,
        campaign_budget: budgetResourceName,
        advertising_channel_type: enums.AdvertisingChannelType.DISPLAY,
        status: enums.CampaignStatus.PAUSED,
        manual_cpc: { enhanced_cpc_enabled: true },
        network_settings: {
          target_google_search: false,
          target_search_network: false,
          target_content_network: true,
          target_partner_search_network: false,
        },
        start_date: startDate,
      },
    }]);
    console.log(`✅ ${camp.resource_name}`);

    // Step 3: Create Ad Group
    console.log('\n3. Creating ad group...');
    const [ag] = await customer.adGroups.create([{
      create: {
        name: `AdGroup_${ts}`,
        campaign: camp.resource_name,
        type: enums.AdGroupType.DISPLAY_STANDARD,
        status: enums.AdGroupStatus.ENABLED,
        cpc_bid_micros: '1000000',
      },
    }]);
    console.log(`✅ ${ag.resource_name}`);

    // Step 4: Upload Image
    console.log('\n4. Uploading image...');
    const img = fs.readFileSync('car-wash-ad.png');
    const [asset] = await customer.assets.create([{
      create: {
        name: `CarWashImage_${ts}`,
        type: enums.AssetType.IMAGE,
        image_asset: { data: img },
      },
    }]);
    console.log(`✅ ${asset.resource_name}`);

    // Step 5: Create Responsive Display Ad
    console.log('\n5. Creating responsive display ad...');
    const [ad] = await customer.adGroupAds.create([{
      create: {
        ad_group: ag.resource_name,
        status: enums.AdGroupAdStatus.ENABLED,
        ad: {
          final_urls: ['https://www.example.com/carwash'],
          responsive_display_ad: {
            marketing_images: [{ asset: asset.resource_name }],
            headlines: [
              { text: 'Premium Car Wash Service' },
              { text: 'Shine Like New Today!' },
            ],
            long_headline: { text: 'Professional Car Wash - Book Now' },
            descriptions: [
              { text: 'Eco-friendly products and expert service.' },
              { text: 'Fast, affordable, and convenient car wash!' },
            ],
            business_name: 'Premium Car Wash',
          },
        },
      },
    }]);
    console.log(`✅ ${ad.resource_name}`);

    console.log('\n🎉 SUCCESS! Google Display Ad with image created!');
    console.log('\n📋 Resources Created:');
    console.log(`Campaign: ${camp.resource_name}`);
    console.log(`Ad Group: ${ag.resource_name}`);
    console.log(`Image Asset: ${asset.resource_name}`);
    console.log(`Ad: ${ad.resource_name}`);
    console.log('\n⚠️  Campaign is PAUSED. Enable it in your Google Ads dashboard to start serving ads.');
    console.log('\n✅ DONE!');

  } catch (err) {
    console.error('\n❌ Error:', err.message);
    if (err.errors) {
      err.errors.forEach((e, i) => {
        console.error(`\n${i + 1}. ${e.message}`);
        if (e.error_code) console.error(`   Code: ${JSON.stringify(e.error_code)}`);
      });
    }
  }
}

createAdWithExistingBudget();

