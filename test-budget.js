require('dotenv').config();
const { GoogleAdsApi, enums } = require('google-ads-api');

const client = new GoogleAdsApi({
  client_id: process.env.GOOGLE_CLIENT_ID,
  client_secret: process.env.GOOGLE_CLIENT_SECRET,
  developer_token: process.env.GOOGLE_DEVELOPER_TOKEN,
  http_options: { useHttp: true },
});

async function testBudgetOnly() {
  const customerId = process.env.GOOGLE_CUSTOMER_ID;
  const mccId = process.env.GOOGLE_MCC_ID;

  const customer = client.Customer({
    customer_id: customerId,
    login_customer_id: mccId,
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
  });

  try {
    console.log('Testing budget creation only...\n');
    
    const response = await customer.campaignBudgets.create([{
      create: {
        name: `TestBudget_${Date.now()}`,
        amount_micros: '5000000', // Long as string
        delivery_method: enums.BudgetDeliveryMethod.STANDARD,
        // Omit explicitly_shared entirely
      },
    }]);

    console.log('✅ Budget created:', response[0].resource_name);

  } catch (err) {
    console.error('❌ Error:', err.message);
    if (err.errors) {
      err.errors.forEach((e, i) => {
        console.error(`\n${i + 1}. ${e.message}`);
        console.error(`   ${JSON.stringify(e.error_code)}`);
        console.error(`   Location:`, e.location);
      });
    }
  }
}

testBudgetOnly();

