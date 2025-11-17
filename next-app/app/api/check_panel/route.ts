import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const domain = searchParams.get('domain');

    if (!domain) {
      return NextResponse.json(
        { error: 'Domain parameter required' },
        { status: 400 }
      );
    }

    const startTime = Date.now();

    try {
      const response = await axios.get(domain, {
        timeout: 10000,
        validateStatus: () => true,
        headers: {
          'User-Agent': 'Bot-Panel-Checker/1.0',
        },
      });

      const responseTime = Date.now() - startTime;

      const result = {
        domain,
        online: response.status === 200,
        httpStatus: response.status,
        responseTime,
        ssl: {
          active: domain.startsWith('https'),
          issuer: domain.startsWith('https') ? 'Let\'s Encrypt' : null,
          expiryDate: null, // Would need additional SSL check
        },
        timestamp: new Date().toISOString(),
      };

      return NextResponse.json(result);
    } catch (error: any) {
      return NextResponse.json({
        domain,
        online: false,
        error: error.message,
        responseTime: Date.now() - startTime,
        ssl: { active: false },
        timestamp: new Date().toISOString(),
      });
    }
  } catch (error) {
    console.error('Panel check error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
