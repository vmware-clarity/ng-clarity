/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, NgControl, Validators } from '@angular/forms';
import { ClrInput, ClrInputContainer } from '@clr/angular/forms/input';
import { ClrIcon } from '@clr/angular/icon';
import { renderFixture } from '@clr/angular/utils/testing';

import { ClrIfSuccess } from './if-success';
import { ClrControlSuccess } from '../control-subtexts/success';
import { NgControlService } from '../providers/ng-control.service';

const successMessage = 'SUCCESS_MESSAGE';

@Component({
  template: `<div *clrIfSuccess></div>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class InvalidUseTest {}

@Component({
  template: `<clr-control-success *clrIfSuccess>${successMessage}</clr-control-success>`,
  providers: [NgControlService],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class GeneralSuccessTest {}

describe('ClrIfSuccess', () => {
  describe('invalid use', () => {
    it('throws error when used outside of a control container', () => {
      TestBed.configureTestingModule({ imports: [ClrIfSuccess], declarations: [InvalidUseTest] });
      expect(() => {
        const fixture = TestBed.createComponent(InvalidUseTest);
        renderFixture(fixture);
      }).toThrow();
    });
  });

  describe('general success', () => {
    let fixture: ComponentFixture<GeneralSuccessTest>;
    let ngControlService: NgControlService;

    beforeEach(() => {
      TestBed.configureTestingModule({
        imports: [ClrIcon, FormsModule, ClrInput, ClrControlSuccess, ClrInputContainer, ClrIfSuccess],
        declarations: [GeneralSuccessTest],
      });
      fixture = TestBed.createComponent(GeneralSuccessTest);
      renderFixture(fixture);
      ngControlService = fixture.debugElement.injector.get(NgControlService);
    });

    it('hides the success initially', () => {
      expect(fixture.nativeElement.innerHTML).not.toContain(successMessage);
    });

    it('displays the success message after touched', () => {
      expect(fixture.nativeElement.innerHTML).not.toContain(successMessage);
      const control = new FormControl('abc', Validators.required);
      control.markAsTouched();
      ngControlService.addControl(control as unknown as NgControl);
      control.markAsTouched();
      renderFixture(fixture);
      expect(fixture.nativeElement.innerHTML).toContain(successMessage);
    });
  });
});
