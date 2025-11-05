require('dotenv').config();
const { GoogleAdsApi } = require('google-ads-api');

const client = new GoogleAdsApi({
  client_id: process.env.GOOGLE_CLIENT_ID,
  client_secret: process.env.GOOGLE_CLIENT_SECRET,
  developer_token: process.env.GOOGLE_DEVELOPER_TOKEN,
  http_options: { useHttp: true },
});

const customerId = process.env.GOOGLE_CUSTOMER_ID;
const mccId = process.env.GOOGLE_MCC_ID;

async function getGoogleAdsStats() {
  try {
    const customer = client.Customer({
      customer_id: customerId,
      login_customer_id: mccId,
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
    });

    console.log('📊 Fetching Google Ads Performance Stats\n');

    // Query for campaign stats
    const campaignQuery = `
      SELECT 
        campaign.id,
        campaign.name,
        campaign.status,
        metrics.impressions,
        metrics.clicks,
        metrics.cost_micros,
        metrics.conversions,
        metrics.ctr,
        metrics.average_cpc
      FROM campaign
      WHERE campaign.status != 'REMOVED'
      ORDER BY metrics.impressions DESC
      LIMIT 10
    `;

    console.log('🔍 Campaign Performance:');
    console.log('─'.repeat(80));
    const campaigns = await customer.query(campaignQuery);
    
    if (campaigns.length === 0) {
      console.log('No campaigns found.');
    } else {
      campaigns.forEach((c, i) => {
        const cost = (c.metrics.cost_micros / 1000000).toFixed(2);
        const cpc = (c.metrics.average_cpc / 1000000).toFixed(2);
        const ctr = (c.metrics.ctr * 100).toFixed(2);
        
        console.log(`\n${i + 1}. ${c.campaign.name}`);
        console.log(`   ID: ${c.campaign.id}`);
        console.log(`   Status: ${c.campaign.status}`);
        console.log(`   📈 Impressions: ${c.metrics.impressions || 0}`);
        console.log(`   👆 Clicks: ${c.metrics.clicks || 0}`);
        console.log(`   💰 Cost: $${cost}`);
        console.log(`   🎯 Conversions: ${c.metrics.conversions || 0}`);
        console.log(`   📊 CTR: ${ctr}%`);
        console.log(`   💵 Avg CPC: $${cpc}`);
      });
    }

    // Query for ad group stats
    console.log('\n\n🔍 Ad Group Performance:');
    console.log('─'.repeat(80));
    
    const adGroupQuery = `
      SELECT 
        ad_group.id,
        ad_group.name,
        campaign.name,
        metrics.impressions,
        metrics.clicks,
        metrics.cost_micros,
        metrics.ctr
      FROM ad_group
      WHERE ad_group.status != 'REMOVED'
      AND metrics.impressions > 0
      ORDER BY metrics.clicks DESC
      LIMIT 10
    `;

    const adGroups = await customer.query(adGroupQuery);
    
    if (adGroups.length === 0) {
      console.log('No ad groups with impressions found.');
    } else {
      adGroups.forEach((ag, i) => {
        const cost = (ag.metrics.cost_micros / 1000000).toFixed(2);
        const ctr = (ag.metrics.ctr * 100).toFixed(2);
        
        console.log(`\n${i + 1}. ${ag.ad_group.name}`);
        console.log(`   Campaign: ${ag.campaign.name}`);
        console.log(`   📈 Impressions: ${ag.metrics.impressions}`);
        console.log(`   👆 Clicks: ${ag.metrics.clicks}`);
        console.log(`   💰 Cost: $${cost}`);
        console.log(`   📊 CTR: ${ctr}%`);
      });
    }

    // Query for ad stats
    console.log('\n\n🔍 Ad Performance:');
    console.log('─'.repeat(80));
    
    const adQuery = `
      SELECT 
        ad_group_ad.ad.id,
        ad_group.name,
        campaign.name,
        metrics.impressions,
        metrics.clicks,
        metrics.cost_micros,
        metrics.ctr
      FROM ad_group_ad
      WHERE ad_group_ad.status != 'REMOVED'
      AND metrics.impressions > 0
      ORDER BY metrics.impressions DESC
      LIMIT 10
    `;

    const ads = await customer.query(adQuery);
    
    if (ads.length === 0) {
      console.log('No ads with impressions found.');
    } else {
      ads.forEach((ad, i) => {
        const cost = (ad.metrics.cost_micros / 1000000).toFixed(2);
        const ctr = (ad.metrics.ctr * 100).toFixed(2);
        
        console.log(`\n${i + 1}. Ad ID: ${ad.ad_group_ad.ad.id}`);
        console.log(`   Campaign: ${ad.campaign.name}`);
        console.log(`   Ad Group: ${ad.ad_group.name}`);
        console.log(`   📈 Impressions: ${ad.metrics.impressions}`);
        console.log(`   👆 Clicks: ${ad.metrics.clicks}`);
        console.log(`   💰 Cost: $${cost}`);
        console.log(`   📊 CTR: ${ctr}%`);
      });
    }

    // Summary
    console.log('\n\n📊 Overall Summary:');
    console.log('─'.repeat(80));
    
    const summaryQuery = `
      SELECT 
        metrics.impressions,
        metrics.clicks,
        metrics.cost_micros,
        metrics.conversions,
        metrics.ctr
      FROM customer
    `;

    const summary = await customer.query(summaryQuery);
    if (summary.length > 0) {
      const s = summary[0].metrics;
      const totalCost = (s.cost_micros / 1000000).toFixed(2);
      const ctr = (s.ctr * 100).toFixed(2);
      
      console.log(`\n   📈 Total Impressions: ${s.impressions || 0}`);
      console.log(`   👆 Total Clicks: ${s.clicks || 0}`);
      console.log(`   💰 Total Cost: $${totalCost}`);
      console.log(`   🎯 Total Conversions: ${s.conversions || 0}`);
      console.log(`   📊 Overall CTR: ${ctr}%`);
    }

    console.log('\n✅ Stats fetched successfully!\n');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.errors) {
      error.errors.forEach((e, i) => {
        console.error(`\n${i + 1}. ${e.message}`);
      });
    }
  }
}

getGoogleAdsStats();

