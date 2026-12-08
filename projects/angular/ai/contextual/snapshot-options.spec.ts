/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { resolveSnapshotOptions, withCallOptions } from './snapshot-options';

describe('snapshot options', () => {
  describe('resolveSnapshotOptions', () => {
    it('describes the whole page with prose and frames, at any depth, by default', () => {
      const resolved = resolveSnapshotOptions();
      expect(resolved.root).toBe('');
      expect(resolved.includeText).toBe(true);
      expect(resolved.includeFrames).toBe(true);
      expect(resolved.depth).toBe(Infinity);
      expect(resolved.excludeSelectors).toEqual([]);
      expect(resolved.excludeTypes).toEqual([]);
      expect(resolved.annotatedOnly).toBe(false);
      expect(resolved.maxTextLength).toBe(100);
      expect(resolveSnapshotOptions({})).toEqual(resolved);
    });

    it('takes what was asked over the defaults', () => {
      expect(resolveSnapshotOptions({ depth: 2, root: 'main' })).toEqual(
        expect.objectContaining({ depth: 2, root: 'main' })
      );
    });

    it('keeps the default for an option given as undefined', () => {
      expect(resolveSnapshotOptions({ root: undefined, depth: undefined })).toEqual(resolveSnapshotOptions());
    });
  });

  describe('types', () => {
    it('leave out prose and frames by their types', () => {
      const resolved = resolveSnapshotOptions({ excludeTypes: ['text', 'frame'] });
      expect(resolved.includeText).toBe(false);
      expect(resolved.includeFrames).toBe(false);
    });
  });

  describe('withCallOptions', () => {
    it('lets a call set the depth and the root over the application’s', () => {
      expect(withCallOptions({ depth: 1, root: 'main' }, { depth: 3, root: 'form' })).toEqual({
        depth: 3,
        root: 'form',
      });
    });

    it('ignores what a call left undefined', () => {
      expect(withCallOptions({ depth: 2, root: 'main' }, { depth: undefined, root: undefined })).toEqual({
        depth: 2,
        root: 'main',
      });
    });

    it('adds a call’s exclusions to the application’s, so an empty list removes none', () => {
      const application = { excludeSelectors: ['nav'], excludeTypes: ['navigation'] };
      expect(withCallOptions(application, { excludeSelectors: ['aside', 'nav'], excludeTypes: [] })).toEqual({
        excludeSelectors: ['nav', 'aside'],
        excludeTypes: ['navigation'],
      });
    });
  });
});
