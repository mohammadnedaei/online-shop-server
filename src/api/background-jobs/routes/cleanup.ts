/**
 * cleanup router
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreRouter('api::background-jobs.cleanup' as any);
