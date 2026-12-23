import { NextRequest } from 'next/server';
import { z } from 'zod';
import { fetchPage } from '@/lib/fetch-page';
import { handle, HttpError, readBody, requireUser } from '@/lib/http';
import { rateLimit } from '@/lib/rateLimit';
import { readAd } from '@/lib/read-ad';

export const maxDuration = 45;
const schema = z.object({ url: z.url({ protocol: /^https$/, error: 'Start the link with https://' }).max(2000) });

/** Reads an ad on another site, so that the person does not have to type it. */
export const POST = (req: NextRequest) =>
  handle(async () => {
    const { userId } = await requireUser();
    const { url } = await readBody(req, schema);
    if (!(await rateLimit(`read-ad:${userId}`, 30, 60 * 60_000)).allowed) throw new HttpError(429, 'You have reached the limit for this hour.');
    const html = await fetchPage(url).catch(() => null);
    const ad = html && readAd(html);
    if (!ad) throw new HttpError(422, 'This site does not let us read the ad. Fill in the title and paste the text yourself.');
    return ad;
  });
