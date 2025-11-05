require('dotenv').config();
const { GoogleAdsApi, enums, services } = require('google-ads-api');
const https = require('https');

const client = new GoogleAdsApi({
  client_id: process.env.GOOGLE_CLIENT_ID,
  client_secret: process.env.GOOGLE_CLIENT_SECRET,
  developer_token: process.env.GOOGLE_DEVELOPER_TOKEN,
  http_options: { useHttp: true },
});

async function createAd() {
  const customerId = process.env.GOOGLE_CUSTOMER_ID;
  const mccId = process.env.GOOGLE_MCC_ID;

  const customer = client.Customer({
    customer_id: customerId,
    login_customer_id: mccId,
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
  });

  try {
    console.log('🚀 Creating Google Display Ad...\n');
    const ts = Date.now();

    // Use GoogleAdsService.mutate for everything
    console.log('1. Creating budget, campaign, ad group, image, and ad...');
    
    // Prepare all mutations
    const budgetResourceName = `-${ts}1`;
    const campaignResourceName = `-${ts}2`;
    const adGroupResourceName = `-${ts}3`;
    const assetResourceName = `-${ts}4`;

    // Load local image
    const fs = require('fs');
    const imageData = fs.readFileSync('car-wash-ad.png');

    // Create all resources in one batch
    const mutateResponse = await customer.mutate([
      // Budget
      {
        campaign_budget: {
          create: {
            resource_name: `customers/${customerId}/campaignBudgets/${budgetResourceName}`,
            name: `Budget_${ts}`,
            amount_micros: '10000000',
            delivery_method: enums.BudgetDeliveryMethod.STANDARD,
          },
        },
      },
      // Campaign
      {
        campaign: {
          create: {
            resource_name: `customers/${customerId}/campaigns/${campaignResourceName}`,
            name: `CarWash_${ts}`,
            campaign_budget: `customers/${customerId}/campaignBudgets/${budgetResourceName}`,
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
        },
      },
      // Ad Group
      {
        ad_group: {
          create: {
            resource_name: `customers/${customerId}/adGroups/${adGroupResourceName}`,
            name: `AdGroup_${ts}`,
            campaign: `customers/${customerId}/campaigns/${campaignResourceName}`,
            type: enums.AdGroupType.DISPLAY_STANDARD,
            status: enums.AdGroupStatus.ENABLED,
            cpc_bid_micros: '1000000',
          },
        },
      },
      // Image Asset
      {
        asset: {
          create: {
            resource_name: `customers/${customerId}/assets/${assetResourceName}`,
            name: `Image_${ts}`,
            type: enums.AssetType.IMAGE,
            image_asset: { data: imageData },
          },
        },
      },
      // Ad
      {
        ad_group_ad: {
          create: {
            ad_group: `customers/${customerId}/adGroups/${adGroupResourceName}`,
            status: enums.AdGroupAdStatus.ENABLED,
            ad: {
              final_urls: ['https://example.com/carwash'],
              responsive_display_ad: {
                marketing_images: [{
                  asset: `customers/${customerId}/assets/${assetResourceName}`,
                }],
                headlines: [
                  { text: 'Premium Car Wash' },
                  { text: 'Shine Like New!' },
                ],
                long_headline: { text: 'Professional Car Wash Service' },
                descriptions: [
                  { text: 'Eco-friendly products and expert care.' },
                  { text: 'Fast, affordable, and convenient!' },
                ],
                business_name: 'Premium Car Wash',
              },
            },
          },
        },
      },
    ]);

    console.log('\n✅ SUCCESS! All resources created!');
    console.log('\n📋 Created Resources:');
    mutateResponse.forEach((result, i) => {
      const names = ['Budget', 'Campaign', 'Ad Group', 'Image', 'Ad'];
      console.log(`${names[i]}: ${result.resource_name}`);
    });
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

createAd();

