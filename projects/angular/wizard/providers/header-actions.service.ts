/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { Injectable, QueryList, signal } from '@angular/core';

import { WizardNavigationService } from './wizard-navigation.service';
import { ClrWizardHeaderAction } from '../wizard-header-action';

@Injectable()
export class HeaderActionService {
  // this service communicates information about the presence/display of header actions
  // across the wizard

  // The wizard assigns the same QueryList again when it changes, so every set must notify.
  private readonly headerActions = signal<QueryList<ClrWizardHeaderAction> | undefined>(undefined, {
    equal: () => false,
  });

  constructor(public navService: WizardNavigationService) {}

  get wizardHeaderActions(): QueryList<ClrWizardHeaderAction> {
    return this.headerActions() as QueryList<ClrWizardHeaderAction>;
  }
  set wizardHeaderActions(headerActions: QueryList<ClrWizardHeaderAction>) {
    this.headerActions.set(headerActions);
  }

  get wizardHasHeaderActions(): boolean {
    const wizardHdrActions = this.wizardHeaderActions;
    if (!wizardHdrActions) {
      return false;
    }
    return wizardHdrActions.toArray().length > 0;
  }

  get currentPageHasHeaderActions(): boolean {
    return this.navService.currentPage ? this.navService.currentPage.hasHeaderActions : false;
  }

  get showWizardHeaderActions(): boolean {
    return !this.currentPageHasHeaderActions && this.wizardHasHeaderActions;
  }

  get displayHeaderActionsWrapper(): boolean {
    return this.currentPageHasHeaderActions || this.wizardHasHeaderActions;
  }
}
