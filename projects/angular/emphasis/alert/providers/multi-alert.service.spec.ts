/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { QueryList } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClrEmphasisModule } from '../../emphasis.module';
import { ClrAlert } from '../alert';
import { MultiAlertService } from './multi-alert.service';

describe('Alert Tests', () => {
  describe('Multi Alert provider', function () {
    let queryList: QueryList<ClrAlert>;
    let alert: ComponentFixture<ClrAlert>;
    let anotherAlert: ComponentFixture<ClrAlert>;
    let thirdAlert: ComponentFixture<ClrAlert>;
    let multiAlertService: MultiAlertService;

    beforeEach(function () {
      multiAlertService = new MultiAlertService();

      TestBed.configureTestingModule({
        imports: [ClrEmphasisModule],
        providers: [{ provide: MultiAlertService, useValue: multiAlertService }],
      });

      alert = TestBed.createComponent(ClrAlert);
      anotherAlert = TestBed.createComponent(ClrAlert);
      thirdAlert = TestBed.createComponent(ClrAlert);

      queryList = new QueryList<ClrAlert>();
      queryList.reset([alert.componentInstance, anotherAlert.componentInstance]);

      multiAlertService.manage(queryList);
    });

    it('next updates the current alert index and cycles when the last index is found', function () {
      expect(multiAlertService.current).toBe(0);
      multiAlertService.next();
      expect(multiAlertService.current).toBe(1);
      multiAlertService.next();
      expect(multiAlertService.current).toBe(0);
    });

    it('previous method updates the current alert index and cycles when the first index is found', function () {
      multiAlertService.next();
      expect(multiAlertService.current).toBe(1);
      multiAlertService.previous();
      expect(multiAlertService.current).toBe(0);
      multiAlertService.previous();
      expect(multiAlertService.current).toBe(1);
    });

    it('close reduces the number of active alerts and updates the index', function () {
      multiAlertService.next();
      expect(multiAlertService.count).toBe(2);
      expect(multiAlertService.current).toBe(1);
      anotherAlert.componentInstance.close();
      expect(multiAlertService.count).toBe(1);
      expect(multiAlertService.current).toBe(0);
      // Ensure current alert does not drop below 0
      alert.componentInstance.close();
      expect(multiAlertService.count).toBe(0);
      expect(multiAlertService.current).toBe(0);
    });

    it('closing first alert show new first alert', function () {
      queryList.reset([alert.componentInstance, anotherAlert.componentInstance, thirdAlert.componentInstance]);
      queryList.notifyOnChanges();
      expect(multiAlertService.count).toBe(3);
      expect(multiAlertService.current).toBe(0);
      alert.componentInstance.close();
      expect(multiAlertService.count).toBe(2);
      expect(multiAlertService.current).toBe(0);
    });

    it('keeps the current alert when an alert before it closes', async function () {
      queryList.reset([alert.componentInstance, anotherAlert.componentInstance, thirdAlert.componentInstance]);
      queryList.notifyOnChanges();
      multiAlertService.current = 2;
      const indexes: number[] = [];
      multiAlertService.changes.subscribe(index => indexes.push(index));

      alert.componentInstance.close();

      expect(multiAlertService.currentAlert).toBe(thirdAlert.componentInstance);
      expect(multiAlertService.current).toBe(1);
      // other alerts closing can happen while a view is checked, so the new index is reported a microtask later
      await Promise.resolve();
      expect(indexes).toEqual([1]);
      multiAlertService.next();
      expect(multiAlertService.currentAlert).toBe(anotherAlert.componentInstance);
    });

    it('keeps the current alert when an alert is added before it', async function () {
      multiAlertService.current = 1;
      const indexes: number[] = [];
      multiAlertService.changes.subscribe(index => indexes.push(index));

      queryList.reset([thirdAlert.componentInstance, alert.componentInstance, anotherAlert.componentInstance]);
      queryList.notifyOnChanges();

      expect(multiAlertService.currentAlert).toBe(anotherAlert.componentInstance);
      expect(multiAlertService.current).toBe(2);
      await Promise.resolve();
      expect(indexes).toEqual([2]);
    });

    it('shows the alert before the current one when the current one is removed', function () {
      queryList.reset([alert.componentInstance, anotherAlert.componentInstance, thirdAlert.componentInstance]);
      queryList.notifyOnChanges();
      multiAlertService.current = 2;

      queryList.reset([alert.componentInstance, anotherAlert.componentInstance]);
      queryList.notifyOnChanges();

      expect(multiAlertService.currentAlert).toBe(anotherAlert.componentInstance);
      expect(multiAlertService.current).toBe(1);
    });

    it('does nothing on next and previous without open alerts', function () {
      queryList.reset([]);
      queryList.notifyOnChanges();

      multiAlertService.next();
      multiAlertService.previous();

      expect(multiAlertService.current).toBe(0);
      expect(multiAlertService.currentAlert).toBeUndefined();
    });

    it('stays within bounds if alerts change dynamically', function () {
      multiAlertService.current = 1;
      queryList.reset([alert.componentInstance]);
      queryList.notifyOnChanges();
      expect(multiAlertService.count).toBe(1);
      expect(multiAlertService.current).toBe(0);
    });

    it('keeps the current index to 0 if all alerts disappear', function () {
      queryList.reset([]);
      queryList.notifyOnChanges();
      expect(multiAlertService.count).toBe(0);
      expect(multiAlertService.current).toBe(0);
    });

    it('notifies of changes even when closing does not change index', function () {
      let changesEmitted = false;
      multiAlertService.changes.subscribe(() => {
        changesEmitted = true;
      });
      alert.componentInstance.close();
      expect(changesEmitted).toBe(true);
    });

    it('updates current alert when alerts programmatically closed', function () {
      let changesEmitted = false;
      multiAlertService.changes.subscribe(() => {
        changesEmitted = true;
      });
      alert.componentRef.setInput('clrAlertClosed', true);
      expect(multiAlertService.current).toBe(0);
      expect(multiAlertService.currentAlert).toBe(anotherAlert.componentInstance);
      expect(changesEmitted).toBe(true);
    });
  });
});
