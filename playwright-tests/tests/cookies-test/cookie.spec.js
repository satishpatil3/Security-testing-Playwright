const { test } = require('@playwright/test');

/*
  ============================================================
  CHANGE ONLY THIS URL
  ============================================================
*/

const TARGET_URL = 'https://www.amazon.in';



  // const TARGET_URL = 'https://github.com';
  // const TARGET_URL = 'https://google.com';
  // const TARGET_URL = 'https://the-internet.herokuapp.com/cookies';
  // const TARGET_URL = 'https://demo.owasp-juice.shop';
  // const TARGET_URL = 'https://facebook.com';



/*
  ============================================================
  UNIVERSAL COOKIE SECURITY TESTING
  ============================================================
*/

test('Universal Website Cookie Security Testing', async ({ page, context, request }) => {

  console.log('\n================================================');
  console.log(' UNIVERSAL COOKIE SECURITY TESTING ');
  console.log('================================================\n');

  console.log('Testing URL:', TARGET_URL);

  /*
    ====================================================
    OPEN WEBSITE
    ====================================================
  */

  const response = await page.goto(TARGET_URL, {
    waitUntil: 'domcontentloaded'
  });

  // Extra wait for dynamic websites
  await page.waitForTimeout(5000);

  /*
    ====================================================
    GET ALL COOKIES
    ====================================================
  */

  const cookies = await context.cookies();

  /*
    ====================================================
    TEST 1 - TOTAL COOKIE COUNT
    ====================================================
  */

  console.log('\n===== TEST 1 : TOTAL COOKIE COUNT =====\n');

  console.log('Total Cookies Found:', cookies.length);

  /*
    ====================================================
    TEST 2 - HTTPONLY FLAG TEST
    ====================================================
  */

  console.log('\n===== TEST 2 : HTTPONLY FLAG =====\n');

  if (cookies.length === 0) {

    console.log('No Cookies Found');

  } else {

    for (const cookie of cookies) {

      console.log('Cookie Name:', cookie.name);

      console.log('HttpOnly:',
        cookie.httpOnly ? 'TRUE' : 'FALSE');

      console.log('--------------------------------');
    }
  }

  /*
    ====================================================
    TEST 3 - SECURE FLAG TEST
    ====================================================
  */

  console.log('\n===== TEST 3 : SECURE FLAG =====\n');

  if (cookies.length === 0) {

    console.log('No Cookies Found');

  } else {

    for (const cookie of cookies) {

      console.log('Cookie Name:', cookie.name);

      console.log('Secure:',
        cookie.secure ? 'TRUE' : 'FALSE');

      console.log('--------------------------------');
    }
  }

  /*
    ====================================================
    TEST 4 - SAMESITE POLICY TEST
    ====================================================
  */

  console.log('\n===== TEST 4 : SAMESITE POLICY =====\n');

  if (cookies.length === 0) {

    console.log('No Cookies Found');

  } else {

    for (const cookie of cookies) {

      console.log('Cookie Name:', cookie.name);

      console.log('SameSite:', cookie.sameSite);

      console.log('--------------------------------');
    }
  }

  /*
    ====================================================
    TEST 5 - JAVASCRIPT COOKIE ACCESS TEST
    ====================================================
  */

  console.log('\n===== TEST 5 : DOCUMENT.COOKIE ACCESS =====\n');

  const jsCookies = await page.evaluate(() => {

    return document.cookie;

  });

  if (jsCookies.length === 0) {

    console.log('No JavaScript Accessible Cookies Found');

  } else {

    console.log(jsCookies);

    console.log('\nCookies Accessible via JavaScript');

    console.log('Possible Missing HttpOnly Flags');
  }

  /*
    ====================================================
    TEST 6 - FULL COOKIE SECURITY AUDIT
    ====================================================
  */

  console.log('\n===== TEST 6 : FULL COOKIE AUDIT =====\n');

  if (cookies.length === 0) {

    console.log('No Cookies Found');

  } else {

    for (const cookie of cookies) {

      console.log({

        name: cookie.name,
        domain: cookie.domain,
        path: cookie.path,
        expires: cookie.expires,
        httpOnly: cookie.httpOnly,
        secure: cookie.secure,
        sameSite: cookie.sameSite

      });

      console.log('--------------------------------');
    }
  }

  /*
    ====================================================
    TEST 7 - SECURITY HEADERS TEST
    ====================================================
  */

  console.log('\n===== TEST 7 : SECURITY HEADERS =====\n');

  try {

    const apiResponse = await request.get(TARGET_URL);

    const headers = apiResponse.headers();

    console.log('Strict-Transport-Security:',
      headers['strict-transport-security'] || 'NOT FOUND');

    console.log('Content-Security-Policy:',
      headers['content-security-policy'] || 'NOT FOUND');

    console.log('X-Frame-Options:',
      headers['x-frame-options'] || 'NOT FOUND');

    console.log('X-Content-Type-Options:',
      headers['x-content-type-options'] || 'NOT FOUND');

    console.log('Referrer-Policy:',
      headers['referrer-policy'] || 'NOT FOUND');

    console.log('Permissions-Policy:',
      headers['permissions-policy'] || 'NOT FOUND');

  } catch (error) {

    console.log('Unable to Fetch Security Headers');
  }

  /*
    ====================================================
    TEST 8 - COOKIE EXPIRY CHECK
    ====================================================
  */

  console.log('\n===== TEST 8 : COOKIE EXPIRY =====\n');

  if (cookies.length === 0) {

    console.log('No Cookies Found');

  } else {

    for (const cookie of cookies) {

      console.log('Cookie:', cookie.name);

      if (cookie.expires === -1) {

        console.log('Session Cookie');

      } else {

        const expiryDate =
          new Date(cookie.expires * 1000);

        console.log('Expiry Date:',
          expiryDate.toString());
      }

      console.log('--------------------------------');
    }
  }

  /*
    ====================================================
    TEST 9 - INSECURE COOKIE DETECTION
    ====================================================
  */

  console.log('\n===== TEST 9 : INSECURE COOKIE DETECTION =====\n');

  if (cookies.length === 0) {

    console.log('No Cookies Found');

  } else {

    for (const cookie of cookies) {

      let issues = [];

      if (!cookie.httpOnly) {
        issues.push('Missing HttpOnly');
      }

      if (!cookie.secure) {
        issues.push('Missing Secure');
      }

      if (cookie.sameSite === 'None') {
        issues.push('SameSite=None');
      }

      if (issues.length > 0) {

        console.log('Cookie:', cookie.name);

        console.log('Issues:',
          issues.join(', '));

        console.log('--------------------------------');
      }
    }
  }

  /*
    ====================================================
    TEST 10 - DOMAIN COOKIE GROUPING
    ====================================================
  */

  console.log('\n===== TEST 10 : DOMAIN GROUPING =====\n');

  if (cookies.length === 0) {

    console.log('No Cookies Found');

  } else {

    const grouped = {};

    for (const cookie of cookies) {

      if (!grouped[cookie.domain]) {
        grouped[cookie.domain] = [];
      }

      grouped[cookie.domain].push(cookie.name);
    }

    console.log(grouped);
  }

  /*
    ====================================================
    TEST 11 - HTTPS CHECK
    ====================================================
  */

  console.log('\n===== TEST 11 : HTTPS CHECK =====\n');

  if (TARGET_URL.startsWith('https://')) {

    console.log('Website Uses HTTPS');

  } else {

    console.log('Website Does NOT Use HTTPS');
  }

  /*
    ====================================================
    TEST 12 - RESPONSE STATUS CODE
    ====================================================
  */

  console.log('\n===== TEST 12 : RESPONSE STATUS =====\n');

  if (response) {

    console.log('Status Code:', response.status());

  } else {

    console.log('No Response');
  }

  /*
    ====================================================
    TEST 13 - COOKIE SIZE CHECK
    ====================================================
  */

  console.log('\n===== TEST 13 : COOKIE SIZE CHECK =====\n');

  if (cookies.length === 0) {

    console.log('No Cookies Found');

  } else {

    for (const cookie of cookies) {

      const size =
        cookie.name.length + cookie.value.length;

      console.log('Cookie:', cookie.name);

      console.log('Approx Size:', size, 'bytes');

      if (size > 4096) {

        console.log('WARNING: Cookie exceeds 4KB');
      }

      console.log('--------------------------------');
    }
  }

  /*
    ====================================================
    TEST 14 - COOKIE PATH CHECK
    ====================================================
  */

  console.log('\n===== TEST 14 : COOKIE PATH CHECK =====\n');

  if (cookies.length === 0) {

    console.log('No Cookies Found');

  } else {

    for (const cookie of cookies) {

      console.log('Cookie:', cookie.name);

      console.log('Path:', cookie.path);

      console.log('--------------------------------');
    }
  }

  /*
    ====================================================
    TEST 15 - COOKIE DOMAIN CHECK
    ====================================================
  */

  console.log('\n===== TEST 15 : COOKIE DOMAIN CHECK =====\n');

  if (cookies.length === 0) {

    console.log('No Cookies Found');

  } else {

    for (const cookie of cookies) {

      console.log('Cookie:', cookie.name);

      console.log('Domain:', cookie.domain);

      console.log('--------------------------------');
    }
  }

  console.log('\n================================================');
  console.log(' SECURITY TESTING COMPLETED ');
  console.log('================================================\n');

});