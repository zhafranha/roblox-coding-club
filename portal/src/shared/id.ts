import { z } from 'zod/mini'

// Stable lowercase slugs double as portable path segments.
export const id = z.string().check(
  z.maxLength(80),
  z.regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/),
  z.refine((value) => !['constructor', 'prototype', 'con', 'prn', 'aux', 'nul'].includes(value)),
)
export const distinctIds = z
  .array(id)
  .check(z.refine((ids) => new Set(ids).size === ids.length, 'Duplicate IDs'))
