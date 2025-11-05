require('dotenv').config();
const { GoogleAdsApi } = require('google-ads-api');
const fs = require('fs');
const path = require('path');

const client = new GoogleAdsApi({
  client_id: process.env.GOOGLE_CLIENT_ID,
  client_secret: process.env.GOOGLE_CLIENT_SECRET,
  developer_token: process.env.GOOGLE_DEVELOPER_TOKEN,
  http_options: { useHttp: true },
});

const createImageDisplayCampaign = async () => {
  try {
    const customer = client.Customer({
      customer_id: process.env.GOOGLE_CUSTOMER_ID,
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
      login_customer_id: process.env.GOOGLE_MCC_ID,
    });

    const campaignName = `Car Wash Display - ${Date.now()}`;
    const startDate = "20251103";
    const endDate = "20251231";

    console.log('🚀 Creating Google Display Ad with Image\n');

    // STEP 1: Create Budget
    console.log('[1/6] Creating budget...');
    const budgetResponse = await customer.campaignBudgets.create([
      {
        name: `${campaignName} Budget`,
        amount_micros: 10000000, // $10/day
        delivery_method: "STANDARD",
      },
    ]);
    const budgetResourceName = budgetResponse.results[0].resource_name;
    console.log(`✅ Budget created: ${budgetResourceName}`);

    // STEP 2: Upload image assets
    console.log('\n[2/6] Uploading image assets...');
    const landscapeBuffer = fs.readFileSync(path.join(__dirname, '1200x628.png'));
    const squareBuffer = fs.readFileSync(path.join(__dirname, '1200x1200.png'));
    const landscapeBase64 = landscapeBuffer.toString("base64");
    const squareBase64 = squareBuffer.toString("base64");

    const landscapeAsset = await customer.assets.create([
      { 
        name: `${campaignName} Landscape`, 
        type: "IMAGE", 
        image_asset: { 
          data: landscapeBase64,
          mime_type: 'image/png'
        } 
      }
    ]);

    const squareAsset = await customer.assets.create([
      { 
        name: `${campaignName} Square`, 
        type: "IMAGE",
        image_asset: { 
          data: squareBase64,
          mime_type: 'image/png'
        }
      }
    ]);

    const landscapeAssetName = landscapeAsset.results[0].resource_name;
    const squareAssetName = squareAsset.results[0].resource_name;
    console.log(`✅ Image assets uploaded:`);
    console.log(`   - Landscape: ${landscapeAssetName}`);
    console.log(`   - Square: ${squareAssetName}`);

    // STEP 3: Create Display Campaign
    console.log('\n[3/6] Creating campaign...');
    const campaignResponse = await customer.campaigns.create([
      {
        name: campaignName,
        advertising_channel_type: "DISPLAY",
        advertising_channel_sub_type: "DISPLAY_STANDARD",
        status: "PAUSED",
        manual_cpc: { enhanced_cpc_enabled: false },
        campaign_budget: budgetResourceName,
        network_settings: {
          target_content_network: true,
          target_google_search: false,
          target_search_network: false,
          target_partner_search_network: false,
        },
        start_date: startDate,
        end_date: endDate,
        language_constants: ["languageConstants/1000"], // English
        geo_target_constants: ["geoTargetConstants/2840"], // United States
        contains_eu_political_advertising: "DOES_NOT_CONTAIN_EU_POLITICAL_ADVERTISING",
      },
    ]);
    const campaignResourceName = campaignResponse.results[0].resource_name;
    console.log(`✅ Campaign created: ${campaignResourceName}`);

    // STEP 4: Create Ad Group
    console.log('\n[4/6] Creating ad group...');
    const adGroupResponse = await customer.adGroups.create([
      {
        name: `${campaignName} Ad Group`,
        campaign: campaignResourceName,
        status: "ENABLED",
        type: "DISPLAY_STANDARD",
      },
    ]);
    const adGroupResourceName = adGroupResponse.results[0].resource_name;
    console.log(`✅ Ad group created: ${adGroupResourceName}`);

    // STEP 5: Create Responsive Display Ad
    console.log('\n[5/6] Creating responsive display ad...');
    const adResponse = await customer.adGroupAds.create([
      {
        ad_group: adGroupResourceName,
        status: "ENABLED",
        ad: {
          responsive_display_ad: {
            headlines: [
              { text: "Premium Car Wash Service" },
              { text: "Shine Like New Today!" },
              { text: "Professional Car Detailing" },
            ],
            long_headline: { text: "Get Your Car Washed by Experts - Book Now!" },
            descriptions: [
              { text: "Eco-friendly products at great prices." },
              { text: "Fast, convenient, and affordable!" },
            ],
            marketing_images: [{ asset: landscapeAssetName }], // 1200x628 landscape
            square_marketing_images: [{ asset: squareAssetName }], // 1200x1200 square
            business_name: "Premium Car Wash",
            // call_to_action_text: "SHOP_NOW", // Removing CTA to avoid error
          },
          final_urls: ["https://www.example.com/carwash"],
        },
      },
    ]);

    console.log(`✅ Ad created: ${adResponse.results[0].resource_name}`);

    console.log('\n🎉 SUCCESS! Google Display Ad with image created!\n');
    console.log('📋 Summary:');
    console.log(`   Budget: ${budgetResourceName}`);
    console.log(`   Campaign: ${campaignResourceName}`);
    console.log(`   Ad Group: ${adGroupResourceName}`);
    console.log(`   Landscape Image: ${landscapeAssetName}`);
    console.log(`   Square Image: ${squareAssetName}`);
    console.log(`   Ad: ${adResponse.results[0].resource_name}`);
    console.log('\n⚠️  Campaign is PAUSED. Enable it in Google Ads dashboard to start serving ads.');
    console.log('✅ DONE!\n');

  } catch (error) {
    console.error("\n❌ Campaign creation failed:", error.message);
    if (error.errors) {
      error.errors.forEach((e, i) => {
        console.error(`\n${i + 1}. ${e.message}`);
        if (e.error_code) console.error(`   Code: ${JSON.stringify(e.error_code)}`);
      });
    }
  }
};

createImageDisplayCampaign();

