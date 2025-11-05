const bizSdk = require('facebook-nodejs-business-sdk');

const FB_CONFIG = {
  PAGE_ID: '928289050357173',
  USER_TOKEN: 'EAALaZCdLbSnEBP8KReHBZBhmtkkciW5rwVgZA8EL3D0JlcCYmTEMiZATaVdnSVZBZC0WYsXkbm303FKjG0DVcGsZCFMOt8nvZCGi5ORd1ZAOcTgJQMQAZBhzQncEPij9WElsI8ZBt4aGNVsBZAutP2e5ESRUI4j3QOGunwaEu6HeRHqL2TppOzEmrEB4mZAyG1ArZCAAZDZD',
  AD_ACCOUNT_ID: 'act_582745508250734',
};

const access_token = FB_CONFIG.USER_TOKEN;
const api = bizSdk.FacebookAdsApi.init(access_token);

async function testAccess() {
  try {
    console.log('🔍 Testing Facebook API Access...\n');

    // Test 1: Get user info
    console.log('1. Testing user access...');
    const https = require('https');
    
    const userInfo = await new Promise((resolve, reject) => {
      https.get(`https://graph.facebook.com/v18.0/me?access_token=${access_token}`, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve(JSON.parse(data)));
        res.on('error', reject);
      }).on('error', reject);
    });
    
    console.log(`✅ User: ${userInfo.name} (ID: ${userInfo.id})`);

    // Test 2: Get ad accounts
    console.log('\n2. Fetching your ad accounts...');
    const adAccounts = await new Promise((resolve, reject) => {
      https.get(`https://graph.facebook.com/v18.0/me/adaccounts?access_token=${access_token}`, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve(JSON.parse(data)));
        res.on('error', reject);
      }).on('error', reject);
    });
    
    if (adAccounts.data && adAccounts.data.length > 0) {
      console.log(`✅ Found ${adAccounts.data.length} ad account(s):`);
      adAccounts.data.forEach((account, i) => {
        console.log(`   ${i + 1}. ${account.id} - ${account.name || 'No name'}`);
      });
    } else {
      console.log('❌ No ad accounts found or no permission to access them.');
    }

    // Test 3: Get pages
    console.log('\n3. Fetching your pages...');
    const pages = await new Promise((resolve, reject) => {
      https.get(`https://graph.facebook.com/v18.0/me/accounts?access_token=${access_token}`, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve(JSON.parse(data)));
        res.on('error', reject);
      }).on('error', reject);
    });
    
    if (pages.data && pages.data.length > 0) {
      console.log(`✅ Found ${pages.data.length} page(s):`);
      pages.data.forEach((page, i) => {
        console.log(`   ${i + 1}. ${page.id} - ${page.name}`);
      });
    } else {
      console.log('❌ No pages found or no permission to access them.');
    }

    // Test 4: Check token permissions
    console.log('\n4. Checking token permissions...');
    const permissions = await new Promise((resolve, reject) => {
      https.get(`https://graph.facebook.com/v18.0/me/permissions?access_token=${access_token}`, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve(JSON.parse(data)));
        res.on('error', reject);
      }).on('error', reject);
    });
    
    if (permissions.data) {
      const granted = permissions.data.filter(p => p.status === 'granted');
      console.log(`✅ Granted permissions (${granted.length}):`);
      granted.forEach(p => console.log(`   - ${p.permission}`));
      
      const needed = ['ads_management', 'ads_read', 'pages_read_engagement', 'pages_manage_ads'];
      console.log('\n📋 Required permissions for ads:');
      needed.forEach(perm => {
        const has = granted.find(p => p.permission === perm);
        console.log(`   ${has ? '✅' : '❌'} ${perm}`);
      });
    }

    console.log('\n✅ Access test complete!');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.response && error.response.error) {
      console.error('Facebook API Error:', error.response.error);
    }
  }
}

testAccess();

