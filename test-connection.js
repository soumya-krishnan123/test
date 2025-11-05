require('dotenv').config();
const { GoogleAdsApi } = require('google-ads-api');

// Try with HTTP/REST instead of gRPC
const client = new GoogleAdsApi({
  client_id: process.env.GOOGLE_CLIENT_ID,
  client_secret: process.env.GOOGLE_CLIENT_SECRET,
  developer_token: process.env.GOOGLE_DEVELOPER_TOKEN,
  http_options: {
    useHttp: true, // Force HTTP/REST instead of gRPC
  },
});

const customerId = process.env.GOOGLE_CUSTOMER_ID;
const mccId = process.env.GOOGLE_MCC_ID;

async function testConnection() {
  try {
    console.log('Testing Google Ads API connection (using HTTP/REST)...');
    console.log(`Developer Token: ${process.env.GOOGLE_DEVELOPER_TOKEN.substring(0, 10)}...`);
    console.log(`MCC ID: ${mccId}`);
    console.log(`Customer ID: ${customerId}`);
    console.log(`Refresh Token: ${process.env.GOOGLE_REFRESH_TOKEN.substring(0, 20)}...\n`);

    const customer = client.Customer({
      customer_id: customerId,
      login_customer_id: mccId,
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
    });

    // Simple query to test connection
    const query = `
      SELECT 
        customer.id,
        customer.descriptive_name,
        customer.currency_code
      FROM customer
      LIMIT 1
    `;

    console.log('Attempting to query customer info...');
    const results = await customer.query(query);
    
    console.log('\n✅ Connection successful!');
    console.log('Customer Info:', JSON.stringify(results[0], null, 2));

  } catch (error) {
    console.error('\n❌ Connection failed:', error.message);
    console.error('\nError details:');
    console.error('- Code:', error.code);
    console.error('- Details:', error.details);
    
    if (error.failure) {
      console.error('\nFailure:', JSON.stringify(error.failure, null, 2));
    }
    if (error.errors) {
      console.error('\nErrors:', JSON.stringify(error.errors, null, 2));
    }
    
    console.error('\n📝 Possible solutions:');
    console.error('1. Check if your Developer Token is approved (not in test mode)');
    console.error('2. Verify the Customer ID has access through the MCC account');
    console.error('3. Ensure Google Ads API is enabled in Google Cloud Console');
    console.error('4. Check if the refresh token is still valid');
  }
}

testConnection();
