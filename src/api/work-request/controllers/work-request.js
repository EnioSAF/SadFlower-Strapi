'use strict';

const { submit } = require('../services/work-request');
const { createCoreController } = require('@strapi/strapi').factories;

function errorResponse(error) {
  const status = Number.isInteger(error.status) && error.status < 500 && error.status >= 400 ? error.status : 500;
  return {
    status,
    name: status === 500 ? 'InternalError' : 'ValidationError',
    message: status === 500 ? 'Internal error' : (error.message || 'Invalid request'),
    code: status === 500 ? 'INTERNAL_ERROR' : (error.code || 'VALIDATION_ERROR'),
    details: status < 500 && error.fields ? { fields: error.fields } : {},
  };
}

module.exports = createCoreController('api::work-request.work-request', ({ strapi }) => ({
  async create(ctx) {
    try {
      const result = await submit({ strapi, ctx });
      ctx.status = result.status;
      if (result.retryAfter) ctx.set('Retry-After', String(result.retryAfter));
      ctx.body = { data: result.data };
    } catch (error) {
      const response = errorResponse(error);
      if (response.status === 500) strapi.log.error('Failed to process a work request');
      ctx.status = response.status;
      if (error.retryAfter) ctx.set('Retry-After', String(error.retryAfter));
      ctx.body = { error: response };
    }
  },
}));
