/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { UrlSegment, UrlSegmentGroup, UrlTree } from '@angular/router';

export type ClrFilledPath =
  | { segments: string[]; missing?: never; invalid?: never }
  | { missing: string; segments?: never; invalid?: never }
  | { invalid: string; segments?: never; missing?: never };

/**
 * Fills `:param` segments, one literal segment per value. `.` and `..` are refused: the router would
 * step up the path to a route nobody classified.
 */
export function fillRoutePath(pattern: string, params: Record<string, string> = {}): ClrFilledPath {
  const segments: string[] = [];
  for (const segment of pattern.split('/').filter(Boolean)) {
    if (!segment.startsWith(':')) {
      segments.push(segment);
      continue;
    }
    const name = segment.slice(1);
    const value = params[name];
    if (typeof value !== 'string' || !value) {
      return { missing: name };
    }
    if (value === '.' || value === '..') {
      return { invalid: name };
    }
    segments.push(value);
  }
  return { segments };
}

/** Built directly: `createUrlTree` would split at slashes and read `..` as a step up. */
export function urlTreeFor(segments: string[], queryParams: Record<string, string> = {}): UrlTree {
  const children: Record<string, UrlSegmentGroup> = segments.length
    ? {
        primary: new UrlSegmentGroup(
          segments.map(path => new UrlSegment(path, {})),
          {}
        ),
      }
    : {};
  return new UrlTree(new UrlSegmentGroup([], children), queryParams);
}
