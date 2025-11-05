const https = require('https');

const FB_CONFIG = {
  USER_TOKEN: 'EAAcqADCBWH8BPZBYXAmi37WhZBhZA2bV2NwvvHTQD1CnIh5fdDIg3ZBgZB60EtUyYs4ezdJZAxhCk076iPrLLTQhpOZAYqSLSjhkjKTQYYnZBM6ByhKZCv1A1IzxidY0Xjx2CB2goPoZA5GhJyQqoQdZCDUIhh2xgTz4XZCJz2nIGb025g50R2WQAK9XZAN2du1sMNEtIu5i1zvgff83s6gQ6K1sZB8GEF0pUThgbZCS1ea58fajC9dg4BZAR6StILwvPov6NUReHzIat3hnsI2xvAvUmogHZBUAZD',
  AD_ACCOUNT_ID: 'act_582745508250734',
};

function apiCall(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(new Error(`Failed to parse: ${data}`));
        }
      });
      res.on('error', reject);
    }).on('error', reject);
  });
}

async function getFacebookAdsStats() {
  try {
    console.log('📊 Fetching Facebook Ads Performance Stats\n');

    // Get campaigns with stats
    console.log('🔍 Campaign Performance:');
    console.log('─'.repeat(80));

    const campaignsUrl = `https://graph.facebook.com/v18.0/${FB_CONFIG.AD_ACCOUNT_ID}/campaigns?fields=id,name,status,objective,insights{impressions,clicks,spend,ctr,cpc,conversions,cost_per_conversion}&access_token=${FB_CONFIG.USER_TOKEN}`;
    
    const campaigns = await apiCall(campaignsUrl);
    
    if (campaigns.error) {
      throw new Error(campaigns.error.message);
    }

    if (!campaigns.data || campaigns.data.length === 0) {
      console.log('No campaigns found.');
    } else {
      campaigns.data.forEach((c, i) => {
        console.log(`\n${i + 1}. ${c.name}`);
        console.log(`   ID: ${c.id}`);
        console.log(`   Status: ${c.status}`);
        console.log(`   Objective: ${c.objective || 'N/A'}`);
        
        if (c.insights && c.insights.data && c.insights.data.length > 0) {
          const stats = c.insights.data[0];
          console.log(`   📈 Impressions: ${stats.impressions || 0}`);
          console.log(`   👆 Clicks: ${stats.clicks || 0}`);
          console.log(`   💰 Spend: $${parseFloat(stats.spend || 0).toFixed(2)}`);
          console.log(`   📊 CTR: ${parseFloat(stats.ctr || 0).toFixed(2)}%`);
          console.log(`   💵 CPC: $${parseFloat(stats.cpc || 0).toFixed(2)}`);
          console.log(`   🎯 Conversions: ${stats.conversions || 0}`);
        } else {
          console.log('   ⚠️  No stats available yet (campaign may be new or paused)');
        }
      });
    }

    // Get ad sets with stats
    console.log('\n\n🔍 Ad Set Performance:');
    console.log('─'.repeat(80));

    const adSetsUrl = `https://graph.facebook.com/v18.0/${FB_CONFIG.AD_ACCOUNT_ID}/adsets?fields=id,name,status,campaign_id,insights{impressions,clicks,spend,ctr}&access_token=${FB_CONFIG.USER_TOKEN}&limit=10`;
    
    const adSets = await apiCall(adSetsUrl);
    
    if (!adSets.data || adSets.data.length === 0) {
      console.log('No ad sets found.');
    } else {
      adSets.data.forEach((as, i) => {
        console.log(`\n${i + 1}. ${as.name}`);
        console.log(`   ID: ${as.id}`);
        console.log(`   Status: ${as.status}`);
        
        if (as.insights && as.insights.data && as.insights.data.length > 0) {
          const stats = as.insights.data[0];
          console.log(`   📈 Impressions: ${stats.impressions || 0}`);
          console.log(`   👆 Clicks: ${stats.clicks || 0}`);
          console.log(`   💰 Spend: $${parseFloat(stats.spend || 0).toFixed(2)}`);
          console.log(`   📊 CTR: ${parseFloat(stats.ctr || 0).toFixed(2)}%`);
        } else {
          console.log('   ⚠️  No stats available yet');
        }
      });
    }

    // Get ads with stats
    console.log('\n\n🔍 Ad Performance:');
    console.log('─'.repeat(80));

    const adsUrl = `https://graph.facebook.com/v18.0/${FB_CONFIG.AD_ACCOUNT_ID}/ads?fields=id,name,status,adset_id,insights{impressions,clicks,spend,ctr}&access_token=${FB_CONFIG.USER_TOKEN}&limit=10`;
    
    const ads = await apiCall(adsUrl);
    
    if (!ads.data || ads.data.length === 0) {
      console.log('No ads found.');
    } else {
      ads.data.forEach((ad, i) => {
        console.log(`\n${i + 1}. ${ad.name || `Ad ${ad.id}`}`);
        console.log(`   ID: ${ad.id}`);
        console.log(`   Status: ${ad.status}`);
        
        if (ad.insights && ad.insights.data && ad.insights.data.length > 0) {
          const stats = ad.insights.data[0];
          console.log(`   📈 Impressions: ${stats.impressions || 0}`);
          console.log(`   👆 Clicks: ${stats.clicks || 0}`);
          console.log(`   💰 Spend: $${parseFloat(stats.spend || 0).toFixed(2)}`);
          console.log(`   📊 CTR: ${parseFloat(stats.ctr || 0).toFixed(2)}%`);
        } else {
          console.log('   ⚠️  No stats available yet');
        }
      });
    }

    // Account overview
    console.log('\n\n📊 Account Overview:');
    console.log('─'.repeat(80));

    const accountUrl = `https://graph.facebook.com/v18.0/${FB_CONFIG.AD_ACCOUNT_ID}/insights?fields=impressions,clicks,spend,ctr,cpc,conversions&access_token=${FB_CONFIG.USER_TOKEN}`;
    
    const accountStats = await apiCall(accountUrl);
    
    if (accountStats.data && accountStats.data.length > 0) {
      const stats = accountStats.data[0];
      console.log(`\n   📈 Total Impressions: ${stats.impressions || 0}`);
      console.log(`   👆 Total Clicks: ${stats.clicks || 0}`);
      console.log(`   💰 Total Spend: $${parseFloat(stats.spend || 0).toFixed(2)}`);
      console.log(`   📊 Overall CTR: ${parseFloat(stats.ctr || 0).toFixed(2)}%`);
      console.log(`   💵 Average CPC: $${parseFloat(stats.cpc || 0).toFixed(2)}`);
      console.log(`   🎯 Total Conversions: ${stats.conversions || 0}`);
    } else {
      console.log('\n   ⚠️  No account-level stats available yet');
    }

    console.log('\n✅ Stats fetched successfully!\n');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
  }
}

getFacebookAdsStats();

