
import { expect, type APIRequestContext } from '@playwright/test';
import { test as apiTest } from '../../src/fixtures/api-fixtures';

// --------------------------------------------------
// 1. Reusable Test Data
// --------------------------------------------------

const bookingData = {
  firstname: 'Karan',
  lastname: 'Devnani',
  totalprice: 1500,
  depositpaid: true,
  bookingdates: {
    checkin: '2026-12-01',
    checkout: '2026-12-05',
  },
  additionalneeds: 'Breakfast',
};

const updatedBookingData = {
  firstname: 'KaranUpdated',
  lastname: 'DevnaniUpdated',
  totalprice: 2000,
  depositpaid: false,
  bookingdates: {
    checkin: '2026-12-10',
    checkout: '2026-12-15',
  },
  additionalneeds: 'Lunch',
};

// --------------------------------------------------
// 2. Reusable Helper Functions
// --------------------------------------------------

async function getAuthToken(apiContext: APIRequestContext): Promise<string> {
  const username = process.env.API_USERNAME;
  const password = process.env.API_PASSWORD;

  if (!username || !password) {
    throw new Error('API_USERNAME or API_PASSWORD is missing from .env');
  }

  const response = await apiContext.post('/auth', {
    data: { username, password },
  });

  const responseBody = await response.json();

  console.log('\nAuthentication Status:', response.status());

  expect(response.status()).toBe(200);

  validateAuthResponse(responseBody);

  return responseBody.token;
}

async function createBooking(
  apiContext: APIRequestContext
): Promise<number> {
  const response = await apiContext.post('/booking', {
    data: bookingData,
  });

  const responseBody = await response.json();

  console.log('\nCreate Booking Status:', response.status());

  expect(response.status()).toBe(200);

  validateBookingCreationResponse(responseBody);

  return responseBody.bookingid;
}


async function cleanupBooking(
  apiContext: APIRequestContext,
  bookingId: number,
  token: string
): Promise<void> {
  const response = await apiContext.delete(`/booking/${bookingId}`, {
    headers: {
      Cookie: `token=${token}`,
    },
  });

  const responseBody = await response.text();

  console.log(`\nCleanup Booking ${bookingId} Status:`, response.status());

  expect(
    response.status(),
    `Failed to clean up booking ${bookingId}. Response: ${responseBody}`
  ).toBe(201);
}

// --------------------------------------------------
// 3. Reusable Response Validation Helpers
// --------------------------------------------------

function validateBookingResponse(booking: any): void {
  expect(booking).toEqual(
    expect.objectContaining({
      firstname: expect.any(String),
      lastname: expect.any(String),
      totalprice: expect.any(Number),
      depositpaid: expect.any(Boolean),
      bookingdates: expect.objectContaining({
        checkin: expect.any(String),
        checkout: expect.any(String),
      }),
    })
  );
}

function validateBookingCreationResponse(responseBody: any): void {
  expect(responseBody).toEqual(
    expect.objectContaining({
      bookingid: expect.any(Number),
      booking: expect.any(Object),
    })
  );

  expect(responseBody.bookingid).toBeGreaterThan(0);
  validateBookingResponse(responseBody.booking);
}

function validateAuthResponse(responseBody: any): void {
  expect(responseBody).toEqual(
    expect.objectContaining({
      token: expect.any(String),
    })
  );

  expect(responseBody.token.length).toBeGreaterThan(0);
}


// --------------------------------------------------
// 3. API Test Cases
// --------------------------------------------------

apiTest.describe('Restful Booker API Tests', () => {

  // 1. API Health Check
  apiTest('should verify Restful Booker API is available @smoke', async ({ apiContext }) => {
    const response = await apiContext.get('/ping');
    const responseBody = await response.text();

    console.log('\nHealth Check Status:', response.status());

    expect(response.status()).toBe(201);
    expect(responseBody).toBe('Created');
  });

  // 2. Authentication - Generate Token
  apiTest('should generate authentication token with valid credentials @smoke', async ({ apiContext }) => {
    const token = await getAuthToken(apiContext);

    expect(typeof token).toBe('string');
    expect(token.length).toBeGreaterThan(0);

    validateAuthResponse({ token });
  });

  // Negative - Invalid Authentication Credentials
  apiTest('should reject invalid authentication credentials @regression', async ({ apiContext }) => {
    const response = await apiContext.post('/auth', {
      data: {
        username: 'invalid_user',
        password: 'invalid_password',
      },
    });

    const responseBody = await response.json();

    console.log('\nInvalid Authentication Status:', response.status());
    console.log('Invalid Authentication Response:', responseBody);

    expect(response.status()).toBe(200);
    expect(responseBody.reason).toBe('Bad credentials');
    expect(responseBody.token).toBeUndefined();
  });

  // 3. Create Booking
  apiTest('should create a new booking @smoke', async ({ apiContext }) => {
    const token = await getAuthToken(apiContext);
    let bookingId: number | undefined;

    try {
      bookingId = await createBooking(apiContext);
    } finally {
      if (bookingId !== undefined) {
        await cleanupBooking(apiContext, bookingId, token);
      }
    }
  });

  // 4. Retrieve Booking
  apiTest('should retrieve an existing booking @regression', async ({ apiContext }) => {
    const token = await getAuthToken(apiContext);
    let bookingId: number | undefined;

    try {
      bookingId = await createBooking(apiContext);

      const response = await apiContext.get(`/booking/${bookingId}`);
      const responseBody = await response.json();

      console.log('\nRetrieve Booking Status:', response.status());

      expect(response.status()).toBe(200);

      validateBookingResponse(responseBody);

      expect(responseBody).toMatchObject(bookingData);
    } finally {
      if (bookingId !== undefined) {
        await cleanupBooking(apiContext, bookingId, token);
      }
    }
  });

  // 5. Update Booking - PUT
  apiTest('should update an existing booking using PUT @regression', async ({ apiContext }) => {
    const token = await getAuthToken(apiContext);
    let bookingId: number | undefined;

    try {
      bookingId = await createBooking(apiContext);

      const response = await apiContext.put(`/booking/${bookingId}`, {
        headers: {
          Cookie: `token=${token}`,
        },
        data: updatedBookingData,
      });

      const responseBody = await response.json();

      console.log('\nPUT Update Status:', response.status());

      expect(response.status()).toBe(200);

      validateBookingResponse(responseBody);

      expect(responseBody).toMatchObject(updatedBookingData);
    } finally {
      if (bookingId !== undefined) {
        await cleanupBooking(apiContext, bookingId, token);
      }
    }
  });

  // Negative - PUT with Non-Existent Booking ID
  apiTest('should reject PUT request for a non-existent booking ID @regression', async ({ apiContext }) => {
    const token = await getAuthToken(apiContext);

    const response = await apiContext.put('/booking/999999999', {
      headers: {
        Cookie: `token=${token}`,
      },
      data: updatedBookingData,
    });

    const responseBody = await response.text();

    console.log('\nPUT Non-Existent Booking Status:', response.status());
    console.log('PUT Non-Existent Booking Response:', responseBody);

    expect(response.status()).toBe(405);
  });

  // 6. Partial Update Booking - PATCH
  apiTest('should partially update a booking using PATCH @regression', async ({ apiContext }) => {
    const token = await getAuthToken(apiContext);
    let bookingId: number | undefined;

    try {
      bookingId = await createBooking(apiContext);

      const response = await apiContext.patch(`/booking/${bookingId}`, {
        headers: {
          Cookie: `token=${token}`,
        },
        data: {
          firstname: 'KaranPatched',
        },
      });

      const responseBody = await response.json();

      console.log('\nPATCH Update Status:', response.status());

      expect(response.status()).toBe(200);

      validateBookingResponse(responseBody);

      // Verify the updated field.
      expect(responseBody.firstname).toBe('KaranPatched');

      // Verify the other fields remain unchanged.
      expect(responseBody.lastname).toBe(bookingData.lastname);
      expect(responseBody.totalprice).toBe(bookingData.totalprice);
      expect(responseBody.depositpaid).toBe(bookingData.depositpaid);
      expect(responseBody.bookingdates).toEqual(bookingData.bookingdates);
    } finally {
      if (bookingId !== undefined) {
        await cleanupBooking(apiContext, bookingId, token);
      }
    }
  });

  // Negative - PATCH with Non-Existent Booking ID
  apiTest('should reject PATCH request for a non-existent booking ID @regression', async ({ apiContext }) => {
    const token = await getAuthToken(apiContext);

    const response = await apiContext.patch('/booking/999999999', {
      headers: {
        Cookie: `token=${token}`,
      },
      data: {
        firstname: 'KaranPatched',
      },
    });

    const responseBody = await response.text();

    console.log('\nPATCH Non-Existent Booking Status:', response.status());
    console.log('PATCH Non-Existent Booking Response:', responseBody);

    expect(response.status()).toBe(405);
  });

  // 7. Delete Booking
  apiTest('should delete an existing booking and verify deletion @regression', async ({ apiContext }) => {
    const token = await getAuthToken(apiContext);
    let bookingId: number | undefined;
    let bookingDeleted = false;

    try {
      bookingId = await createBooking(apiContext);

      const deleteResponse = await apiContext.delete(`/booking/${bookingId}`, {
        headers: {
          Cookie: `token=${token}`,
        },
      });

      const deleteBody = await deleteResponse.text();

      console.log('\nDelete Booking Status:', deleteResponse.status());
      console.log('Delete Booking Response:', deleteBody);

      expect(deleteResponse.status()).toBe(201);
      bookingDeleted = true;

      const getResponse = await apiContext.get(`/booking/${bookingId}`);
      const getBody = await getResponse.text();

      console.log('Verify Deletion Status:', getResponse.status());
      console.log('Verify Deletion Response:', getBody);

      expect(getResponse.status()).toBe(404);
    } finally {
      // If deletion did not happen successfully, attempt cleanup.
      if (bookingId !== undefined && !bookingDeleted) {
        await cleanupBooking(apiContext, bookingId, token);
      }
    }
  });

  // Negative - DELETE without Authentication
  apiTest('should reject DELETE request without authentication @regression', async ({ apiContext }) => {
    // Token is obtained only for cleanup.
    // It is deliberately NOT sent with the DELETE request.
    const cleanupToken = await getAuthToken(apiContext);

    let bookingId: number | undefined;

    try {
      bookingId = await createBooking(apiContext);

      const response = await apiContext.delete(`/booking/${bookingId}`);

      const responseBody = await response.text();

      console.log('\nUnauthenticated DELETE Status:', response.status());
      console.log('Unauthenticated DELETE Response:', responseBody);

      expect(response.status()).toBe(403);

    } finally {
      // Clean up the booking using valid authentication.
      if (bookingId !== undefined) {
        await cleanupBooking(apiContext, bookingId, cleanupToken);
      }
    }
  });

  // 8. Negative - Invalid Booking ID
  apiTest('should return 404 for a non-existent booking ID @regression', async ({ apiContext }) => {
    const response = await apiContext.get('/booking/999999999');

    console.log('\nInvalid Booking ID Status:', response.status());

    expect(response.status()).toBe(404);
  });

  // 9. Negative - Invalid Payload
  apiTest('should return 500 for the observed invalid booking payload @regression', async ({ apiContext }) => {
    const response = await apiContext.post('/booking', {
      data: {
        firstname: 'Karan',
        totalprice: 'invalid-price',
      },
    });

    const responseBody = await response.text();

    console.log('\nInvalid Payload Status:', response.status());

    // Observed behaviour of the demo API.
    // A production API should ideally return a 4xx validation response.
    expect(response.status()).toBe(500);
    expect(responseBody).toBe('Internal Server Error');
  });

  // 10. Negative - Authentication Failure
  apiTest('should reject PUT request without authentication @regression', async ({ apiContext }) => {
    // Obtain a token only for cleanup. It is deliberately not sent
    // with the PUT request being tested.
    const cleanupToken = await getAuthToken(apiContext);
    let bookingId: number | undefined;

    try {
      bookingId = await createBooking(apiContext);

      const response = await apiContext.put(`/booking/${bookingId}`, {
        data: updatedBookingData,
      });

      const responseBody = await response.text();

      console.log('\nUnauthenticated PUT Status:', response.status());

      expect(response.status()).toBe(403);
    } finally {
      if (bookingId !== undefined) {
        await cleanupBooking(apiContext, bookingId, cleanupToken);
      }
    }
  });

});
