/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { renderIcon } from './icon.renderer.js';
import { ClarityIcons } from './icon.service.js';
import { IconAlias, IconShapeTuple } from './interfaces/icon.interfaces.js';
import { testIcons } from './utils/test-icons.js';

describe('ClarityIcons service: ', () => {
  describe('addIcons: ', () => {
    it('should add icons to the registry using legacy call signature', () => {
      ClarityIcons.addIcons(['test01', 'testing']);
      expect(ClarityIcons.getIconShape('test01')).toEqual('testing');
    });

    it('should be able to add multiple icons to the registry using legacy call signature', () => {
      ClarityIcons.addIcons(['test02', 'testing'], ['test03', 'ohai']);
      expect(ClarityIcons.getIconShape('test02')).toEqual('testing');
      expect(ClarityIcons.getIconShape('test03')).toEqual('ohai');
    });

    it('should add icons to the registry using icon shapes', () => {
      const [, testShape] = testIcons.justOutline;
      const expected = renderIcon(testShape);
      ClarityIcons.addIcons(['test04', testShape]);
      expect(ClarityIcons.getIconShape('test04')).toEqual(expected);
    });

    it('should add icons to the registry using strings', () => {
      ClarityIcons.addIcons(['test05', 'testing']);
      expect(ClarityIcons.getIconShape('test05')).toEqual('testing');
    });

    it('should not overwrite icons that have already been added to the registry (legacy api)', () => {
      const [, testShape] = testIcons.justOutline;
      ClarityIcons.addIcons(['test06', 'testing']);
      expect(ClarityIcons.getIconShape('test06')).toEqual('testing');
      ClarityIcons.addIcons(['test06', testShape]);
      expect(ClarityIcons.getIconShape('test06')).toEqual('testing');
    });
  });

  describe('addIcon: ', () => {
    it('should add icons to the registry using icon shape tuples', () => {
      const [, testShape] = testIcons.badgedIcon;
      const expected = renderIcon(testShape);
      ClarityIcons.addIcons(['test07', testShape]);
      expect(ClarityIcons.getIconShape('test07')).toEqual(expected);
    });

    it('should add icons to the registry using string tuples', () => {
      ClarityIcons.addIcons(['test08', 'testing']);
      expect(ClarityIcons.getIconShape('test08')).toEqual('testing');
    });

    it('should not overwrite icons that have already been added to the registry (legacy api)', () => {
      ClarityIcons.addIcons(['test09', 'ohai']);
      expect(ClarityIcons.getIconShape('test09')).toEqual('ohai');
      ClarityIcons.addIcons(['test09', 'kthxbye']);
      expect(ClarityIcons.getIconShape('test09')).toEqual('ohai');
    });
  });

  describe('getIconShape: ', () => {
    it('should return the icon shape without copying the whole registry', () => {
      const [, testShape] = testIcons.justOutline;
      ClarityIcons.addIcons(['test10', testShape]);

      const registrySpy = vi.spyOn(ClarityIcons, 'registry', 'get');

      expect(ClarityIcons.getIconShape('test10')).toEqual(renderIcon(testShape));
      expect(registrySpy).not.toHaveBeenCalled();
    });

    it('should fall back to the unknown icon shape when the name is "unknown" and not registered', () => {
      expect(ClarityIcons.getIconShape('unknown')).toEqual(ClarityIcons.registry['unknown']);
    });

    it('should return undefined for an unregistered icon name', () => {
      expect(ClarityIcons.getIconShape('does-not-exist')).toBeUndefined();
    });
  });

  describe('getIconNameFromShape: ', () => {
    it('should return the icon name string from an icon shape tuple', () => {
      const testIcon: IconShapeTuple = ['test09', 'ohai'];
      ClarityIcons.addIcons(testIcon);
      expect(ClarityIcons.getIconNameFromShape(testIcon)).toEqual('test09');
    });
  });

  describe('addAliases: ', () => {
    it('should be able to set an array of aliases', () => {
      const iconName = 'unknown';
      const aliases: IconAlias[] = [
        [iconName, ['whut']],
        [iconName, ['huh']],
        [iconName, ['ItsAMystery']],
      ];

      const theUnknownIcon = ClarityIcons.getIconShape(iconName);
      ClarityIcons.addAliases(...aliases);
      expect(ClarityIcons.getIconShape('whut')).toEqual(theUnknownIcon);
      expect(ClarityIcons.getIconShape('huh')).toEqual(theUnknownIcon);
      expect(ClarityIcons.getIconShape('ItsAMystery')).toEqual(theUnknownIcon);
    });
  });

  describe('registry state: ', () => {
    it('does not create a window.CDS global', () => {
      ClarityIcons.addIcons(['no-global-test', 'ohai']);
      expect((window as any).CDS).toBeUndefined();
    });

    it('adds aliases for user-defined icon shapes', () => {
      const [, outlineShape] = testIcons.justOutline;
      ClarityIcons.addIcons(['custom-shape', outlineShape]);
      ClarityIcons.addAliases(['custom-shape', ['custom-alias']]);
      expect(ClarityIcons.getIconShape('custom-alias')).toEqual(renderIcon(outlineShape));
    });

    // The registry is static and tests run in random order, so these two tests use different names.
    it('does not treat Object.prototype members as registered shapes', () => {
      expect(ClarityIcons.getIconShape('constructor')).toBeUndefined();
      expect(ClarityIcons.getIconShape('hasOwnProperty')).toBeUndefined();
    });

    it('registers shapes named like Object.prototype members', () => {
      ClarityIcons.addIcons(['toString', 'prototype-name-test']);
      expect(ClarityIcons.getIconShape('toString')).toBe('prototype-name-test');
    });

    it('does not emit when addIcons adds nothing new', () => {
      ClarityIcons.addIcons(['no-op-test', 'ohai']);
      const emissions: void[] = [];
      const subscription = ClarityIcons.updates.subscribe(value => emissions.push(value));

      ClarityIcons.addIcons(['no-op-test', 'something else']);
      ClarityIcons.addIcons();

      expect(emissions.length).toBe(0);
      expect(ClarityIcons.getIconShape('no-op-test')).toBe('ohai');
      subscription.unsubscribe();
    });

    it('does not emit when addAliases adds nothing new', () => {
      const emissions: void[] = [];
      const subscription = ClarityIcons.updates.subscribe(value => emissions.push(value));

      ClarityIcons.addAliases(['no-op-missing-icon', ['no-op-alias']]);
      ClarityIcons.addAliases();

      expect(emissions.length).toBe(0);
      expect(ClarityIcons.getIconShape('no-op-alias')).toBeUndefined();
      subscription.unsubscribe();
    });

    it('does not emit when addAliases re-adds an identical alias', () => {
      ClarityIcons.addIcons(['same-alias-test', 'ohai']);
      ClarityIcons.addAliases(['same-alias-test', ['same-alias-test-alias']]);
      const emissions: void[] = [];
      const subscription = ClarityIcons.updates.subscribe(value => emissions.push(value));

      ClarityIcons.addAliases(['same-alias-test', ['same-alias-test-alias']]);

      expect(emissions.length).toBe(0);
      expect(ClarityIcons.getIconShape('same-alias-test-alias')).toBe('ohai');
      subscription.unsubscribe();
    });

    it('returns the same updates observable on every access', () => {
      expect(ClarityIcons.updates).toBe(ClarityIcons.updates);
    });

    it('emits without a value after icons or aliases are added', () => {
      const values: unknown[] = [];
      const shapesAtEmission: unknown[][] = [];
      const subscription = ClarityIcons.updates.subscribe(value => {
        values.push(value);
        shapesAtEmission.push([
          ClarityIcons.getIconShape('updates-test'),
          ClarityIcons.getIconShape('updates-test-alias'),
        ]);
      });

      ClarityIcons.addIcons(['updates-test', 'ohai']);
      ClarityIcons.addAliases(['updates-test', ['updates-test-alias']]);

      expect(values).toEqual([undefined, undefined]);
      expect(shapesAtEmission).toEqual([
        ['ohai', undefined],
        ['ohai', 'ohai'],
      ]);
      subscription.unsubscribe();
    });
  });
});
