/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { sampleCards, sortCardsFn } from '@clr/addons/testing';
import { AppfxTranslateModule } from '@clr/addons/translate';
import { ClrCheckboxModule } from '@clr/angular/forms/checkbox';
import { ClrDropdownModule } from '@clr/angular/popover/dropdown';
import { renderFixture } from '@clr/angular/utils/testing';

import { AppfxCardInternal } from '../appfx-card-container.interface';
import { AppfxCardContainerSettingsComponent } from './appfx-card-container-settings.component';

describe('AppfxCardContainerSettingsComponent', () => {
  let fixture: ComponentFixture<AppfxCardContainerSettingsComponent>;
  let component: AppfxCardContainerSettingsComponent;
  let sampleContainerCards: AppfxCardInternal[];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ClrDropdownModule, ClrCheckboxModule, AppfxTranslateModule],
      declarations: [AppfxCardContainerSettingsComponent],
    });
    fixture = TestBed.createComponent(AppfxCardContainerSettingsComponent);
    component = fixture.componentInstance;
    sampleContainerCards = [...sampleCards];
  });

  beforeEach(() => {
    fixture.componentRef.setInput('containerCards', [...sampleContainerCards]);
    renderFixture(fixture);
  });

  it('should create component', () => {
    expect(component).toBeDefined();
  });

  describe('when pass card list to settings component', () => {
    it('then should sort cards according to title', () => {
      const sortedCards = [...sampleContainerCards];
      const expectedSortedCards = sortedCards.sort(sortCardsFn);
      expect(component.cards).toEqual(expectedSortedCards);
    });
  });

  describe('when call toggleShowHide', () => {
    it('then emit event with cardId', () => {
      vi.spyOn(component.toggleCardVisibility, 'emit');
      component.toggleShowHide(sampleContainerCards[0]);
      renderFixture(fixture);
      expect(component.toggleCardVisibility.emit).toHaveBeenCalledWith(sampleContainerCards[0].id);
    });

    it('then should not emit event when canHide property of the card is false', () => {
      vi.spyOn(component.toggleCardVisibility, 'emit');
      component.toggleShowHide(sampleContainerCards[2]);
      renderFixture(fixture);
      expect(component.toggleCardVisibility.emit).not.toHaveBeenCalled();
    });
  });
});

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<appfx-card-container-settings
    [containerCards]="cards()"
    (toggleCardVisibility)="toggled.push($event)"
  ></appfx-card-container-settings>`,
})
class OnPushHostComponent {
  readonly cards = signal<AppfxCardInternal[]>(sampleCards.map(card => ({ ...card })));
  toggled: string[] = [];
}

describe('AppfxCardContainerSettingsComponent in an OnPush host', () => {
  let fixture: ComponentFixture<OnPushHostComponent>;

  function checkboxes(): HTMLInputElement[] {
    return Array.from(document.querySelectorAll('.container-settings input[type="checkbox"]'));
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [ClrDropdownModule, ClrCheckboxModule, AppfxTranslateModule],
      declarations: [AppfxCardContainerSettingsComponent, OnPushHostComponent],
    });
    fixture = TestBed.createComponent(OnPushHostComponent);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    fixture.nativeElement.querySelector('.settings-btn').click();
    await fixture.whenStable();
  });

  afterEach(() => fixture.destroy());

  it('renders new cards given while the menu is open', async () => {
    const [first, ...rest] = fixture.componentInstance.cards();
    fixture.componentInstance.cards.set([{ ...first, hidden: true }, ...rest]);
    await fixture.whenStable();

    expect(checkboxes().map(checkbox => checkbox.checked)).toEqual([false, ...rest.map(card => !card.hidden)]);
  });

  it('renders cards written from code while the menu is open', async () => {
    const settings = fixture.debugElement.query(By.directive(AppfxCardContainerSettingsComponent))
      .componentInstance as AppfxCardContainerSettingsComponent;
    const [first, ...rest] = fixture.componentInstance.cards();

    settings.containerCards = [{ ...first, hidden: true }, ...rest];
    await fixture.whenStable();

    expect(checkboxes().map(checkbox => checkbox.checked)).toEqual([false, ...rest.map(card => !card.hidden)]);
  });

  it('emits the card to toggle', () => {
    checkboxes()[0].click();

    expect(fixture.componentInstance.toggled).toEqual([sampleCards[0].id]);
  });
});
