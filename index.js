require('dotenv').config();
const { GoogleAdsApi, enums } = require('google-ads-api');
const https = require('https');

const client = new GoogleAdsApi({
  client_id: process.env.GOOGLE_CLIENT_ID,
  client_secret: process.env.GOOGLE_CLIENT_SECRET,
  developer_token: process.env.GOOGLE_DEVELOPER_TOKEN,
  http_options: { useHttp: true },
});

async function main() {
  const customerId = process.env.GOOGLE_CUSTOMER_ID;
  const mccId = process.env.GOOGLE_MCC_ID;

  const customer = client.Customer({
    customer_id: customerId,
    login_customer_id: mccId,
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
  });

  try {
    console.log('🚀 Creating Google Display Ad with Image...\n');
    const ts = Date.now();

    // Step 1: Budget
    console.log('1. Creating budget...');
    const budget = await customer.campaignBudgets.create([{
      create: {
        name: `Budget_${ts}`,
        amount_micros: '10000000', // Must be string for Long type
        delivery_method: enums.BudgetDeliveryMethod.STANDARD,
      },
    }]);
    console.log(`✅ ${budget[0].resource_name}`);

    // Step 2: Campaign
    console.log('\n2. Creating campaign...');
    const campaign = await customer.campaigns.create([{
      create: {
        name: `CarWashCampaign_${ts}`,
        campaign_budget: budget[0].resource_name,
        advertising_channel_type: enums.AdvertisingChannelType.DISPLAY,
        status: enums.CampaignStatus.PAUSED,
        manual_cpc: { enhanced_cpc_enabled: true },
        network_settings: {
          target_google_search: false,
          target_search_network: false,
          target_content_network: true,
          target_partner_search_network: false,
        },
      },
    }]);
    console.log(`✅ ${campaign[0].resource_name}`);

    // Step 3: Ad Group
    console.log('\n3. Creating ad group...');
    const adGroup = await customer.adGroups.create([{
      create: {
        name: `AdGroup_${ts}`,
        campaign: campaign[0].resource_name,
        type: enums.AdGroupType.DISPLAY_STANDARD,
        status: enums.AdGroupStatus.ENABLED,
        cpc_bid_micros: '1000000', // String for Long
      },
    }]);
    console.log(`✅ ${adGroup[0].resource_name}`);

    // Step 4: Image
    console.log('\n4. Uploading image...');
    const img = await downloadImage();
    const asset = await customer.assets.create([{
      create: {
        name: `Image_${ts}`,
        type: enums.AssetType.IMAGE,
        image_asset: { data: img },
      },
    }]);
    console.log(`✅ ${asset[0].resource_name}`);

    // Step 5: Ad
    console.log('\n5. Creating ad...');
    const ad = await customer.adGroupAds.create([{
      create: {
        ad_group: adGroup[0].resource_name,
        status: enums.AdGroupAdStatus.ENABLED,
        ad: {
          final_urls: ['https://example.com/carwash'],
          responsive_display_ad: {
            marketing_images: [{ asset: asset[0].resource_name }],
            headlines: [
              { text: 'Premium Car Wash' },
              { text: 'Shine Like New!' },
            ],
            long_headline: { text: 'Professional Car Wash Today' },
            descriptions: [
              { text: 'Eco-friendly products, expert service.' },
              { text: 'Fast, affordable, and convenient!' },
            ],
            business_name: 'Premium Car Wash',
          },
        },
      },
    }]);
    console.log(`✅ ${ad[0].resource_name}`);

    console.log('\n🎉 SUCCESS! Google Display Ad created with image!');
    console.log('\n📋 Resources:');
    console.log(`Budget: ${budget[0].resource_name}`);
    console.log(`Campaign: ${campaign[0].resource_name}`);
    console.log(`Ad Group: ${adGroup[0].resource_name}`);
    console.log(`Image: ${asset[0].resource_name}`);
    console.log(`Ad: ${ad[0].resource_name}`);
    console.log('\n⚠️  Campaign is PAUSED - enable in Google Ads dashboard.');

  } catch (err) {
    console.error('\n❌ Error:', err.message);
    if (err.errors) {
      err.errors.forEach((e, i) => {
        console.error(`\n${i + 1}. ${e.message}`);
        if (e.error_code) console.error(`   ${JSON.stringify(e.error_code)}`);
      });
    }
  }
}

function downloadImage() {
  return new Promise((ok, fail) => {
    https.get('https://via.placeholder.com/1200x628/0066cc/ffffff.png?text=Car+Wash', res => {
      const d = [];
      res.on('data', c => d.push(c));
      res.on('end', () => ok(Buffer.concat(d)));
    }).on('error', fail);
  });
}

main();

