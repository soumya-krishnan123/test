require('dotenv').config();
const { GoogleAdsApi, enums } = require('google-ads-api');
const https = require('https');

const client = new GoogleAdsApi({
  client_id: process.env.GOOGLE_CLIENT_ID,
  client_secret: process.env.GOOGLE_CLIENT_SECRET,
  developer_token: process.env.GOOGLE_DEVELOPER_TOKEN,
  http_options: { useHttp: true },
});

async function createDisplayAd() {
  const customerId = process.env.GOOGLE_CUSTOMER_ID;
  const mccId = process.env.GOOGLE_MCC_ID;

  const customer = client.Customer({
    customer_id: customerId,
    login_customer_id: mccId,
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
  });

  try {
    console.log('🚀 Creating Google Display Ad with Image...\n');
    const timestamp = Date.now();

    // Create campaign with implicit budget
    console.log('1. Creating campaign...');
    const campaignResponse = await customer.mutateResources([
      {
        _resource: 'Campaign',
        name: `Car Wash Display - ${timestamp}`,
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
    ]);

    const campaignResourceName = campaignResponse.results[0].resource_name;
    console.log(`✅ Campaign: ${campaignResourceName}`);

    // Create ad group
    console.log('\n2. Creating ad group...');
    const adGroupResponse = await customer.mutateResources([
      {
        _resource: 'AdGroup',
        name: `Car Wash Ads - ${timestamp}`,
        campaign: campaignResourceName,
        type: enums.AdGroupType.DISPLAY_STANDARD,
        status: enums.AdGroupStatus.ENABLED,
        cpc_bid_micros: 1000000,
      },
    ]);

    const adGroupResourceName = adGroupResponse.results[0].resource_name;
    console.log(`✅ Ad Group: ${adGroupResourceName}`);

    // Upload image
    console.log('\n3. Uploading image...');
    const imageData = await downloadImage();
    
    const assetResponse = await customer.mutateResources([
      {
        _resource: 'Asset',
        name: `Car Wash ${timestamp}`,
        type: enums.AssetType.IMAGE,
        image_asset: { data: imageData },
      },
    ]);

    const assetResourceName = assetResponse.results[0].resource_name;
    console.log(`✅ Image: ${assetResourceName}`);

    // Create ad
    console.log('\n4. Creating responsive display ad...');
    const adResponse = await customer.mutateResources([
      {
        _resource: 'AdGroupAd',
        ad_group: adGroupResourceName,
        status: enums.AdGroupAdStatus.ENABLED,
        ad: {
          final_urls: ['https://www.example.com/carwash'],
          responsive_display_ad: {
            marketing_images: [{ asset: assetResourceName }],
            headlines: [
              { text: 'Premium Car Wash' },
              { text: 'Shine Like New!' },
            ],
            long_headline: { text: 'Professional Car Wash Service Today' },
            descriptions: [
              { text: 'Eco-friendly & expert service at great prices.' },
              { text: 'Fast, convenient, and your car will love us!' },
            ],
            business_name: 'Premium Car Wash',
          },
        },
      },
    ]);

    const adResourceName = adResponse.results[0].resource_name;
    console.log(`✅ Ad: ${adResourceName}`);

    console.log('\n🎉 SUCCESS!');
    console.log('\n📋 Resources Created:');
    console.log(`   Campaign: ${campaignResourceName}`);
    console.log(`   Ad Group: ${adGroupResourceName}`);
    console.log(`   Image: ${assetResourceName}`);
    console.log(`   Ad: ${adResourceName}`);
    console.log('\n⚠️  Campaign is PAUSED - enable in Google Ads dashboard.');

  } catch (err) {
    console.error('\n❌ Error:', err.message);
    if (err.errors) {
      err.errors.forEach((e, i) => {
        console.error(`\n  ${i + 1}. ${e.message}`);
        if (e.error_code) console.error(`     ${JSON.stringify(e.error_code)}`);
      });
    }
  }
}

async function downloadImage() {
  return new Promise((resolve, reject) => {
    const url = 'https://via.placeholder.com/1200x628/0066cc/ffffff.png?text=Car+Wash+Service';
    https.get(url, (res) => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
    }).on('error', reject);
  });
}

createDisplayAd();

