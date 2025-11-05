const https = require('https');

const TOKEN = 'EAAcqADCBWH8BP9BXCypIFPnO24ouUXUiYfguWrjrWIBYJSzD8otgKKwI75qU1WtUegiFLZA5ZApdi4rEjHZAS1VfTc7IQbsHQvhrBde7E6gSijF7W9UgdDjgEkfkfAXZAJXlT0JYywFMUBK3UpuaXgBYnK1Q3mGWmxCj9AjzU1DVBgVMSqoneJJkODhO6ZACZCcCy4JrPSo55DGDJiJMsLf2tNaJRwol55ZAOahAxlwlDCiC8WCUqT03v05pZCZCnKG1RrxIQd7yACj2EauQJrwZCKxZBo3DEnhHJZAx9AZDZD';

function apiCall(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          resolve(data);
        }
      });
      res.on('error', reject);
    }).on('error', reject);
  });
}

async function verify() {
  console.log('🔍 Verifying Facebook Access Token...\n');

  try {
    // Check token info
    console.log('1. Checking token info...');
    const tokenInfo = await apiCall(`https://graph.facebook.com/v18.0/debug_token?input_token=${TOKEN}&access_token=${TOKEN}`);
    console.log('Token Info:', JSON.stringify(tokenInfo, null, 2));

    // Check permissions
    console.log('\n2. Checking permissions...');
    const perms = await apiCall(`https://graph.facebook.com/v18.0/me/permissions?access_token=${TOKEN}`);
    if (perms.data) {
      console.log('Permissions:');
      perms.data.forEach(p => {
        console.log(`  ${p.status === 'granted' ? '✅' : '❌'} ${p.permission} (${p.status})`);
      });
    } else {
      console.log('Response:', perms);
    }

    // Try to get ad accounts
    console.log('\n3. Fetching ad accounts...');
    const accounts = await apiCall(`https://graph.facebook.com/v18.0/me/adaccounts?fields=id,name,account_id,account_status&access_token=${TOKEN}`);
    if (accounts.data && accounts.data.length > 0) {
      console.log(`✅ Found ${accounts.data.length} ad account(s):`);
      accounts.data.forEach((acc, i) => {
        console.log(`\n  ${i + 1}. ID: ${acc.id}`);
        console.log(`     Name: ${acc.name || 'N/A'}`);
        console.log(`     Account ID: ${acc.account_id}`);
        console.log(`     Status: ${acc.account_status}`);
      });
    } else {
      console.log('Response:', JSON.stringify(accounts, null, 2));
    }

    // Try direct ad account access
    console.log('\n4. Testing direct access to ad account 582745508250734...');
    const directAccess = await apiCall(`https://graph.facebook.com/v18.0/act_582745508250734?fields=id,name,account_status&access_token=${TOKEN}`);
    console.log('Direct Access Result:', JSON.stringify(directAccess, null, 2));

  } catch (error) {
    console.error('Error:', error.message);
  }
}

verify();

