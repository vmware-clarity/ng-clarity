/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, signal } from '@angular/core';

@Component({
  selector: 'appfx-spinner',
  standalone: false,
  templateUrl: 'spinner.component.html',
  styleUrls: ['spinner.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpinnerComponent {
  /**
   * Emits when the action button is clicked.
   */
  @Output() actionClick: EventEmitter<void> = new EventEmitter();

  // Inputs are signals, so that a value written from code renders under OnPush.
  readonly #message = signal<string>(undefined as unknown as string);
  readonly #politeness = signal<'assertive' | 'polite' | 'off'>('assertive');
  readonly #isModal = signal<boolean>(true);
  readonly #progressDetails = signal<string>(undefined as unknown as string);
  readonly #showActionButton = signal<boolean>(false);
  readonly #actionButtonLabel = signal<string>(undefined as unknown as string);

  /**
   * String that should be announced
   */
  @Input()
  get message(): string {
    return this.#message();
  }

  set message(message: string) {
    this.#message.set(message);
  }

  /**
   * Politeness when announcing, This could be 'polite', 'assertive' or 'off'
   * @default 'assertive'
   */
  @Input()
  get politeness(): 'assertive' | 'polite' | 'off' {
    return this.#politeness();
  }

  set politeness(politeness: 'assertive' | 'polite' | 'off') {
    this.#politeness.set(politeness);
  }

  /**
   * Modal content has its own container (the modal), so that overlay spinner is already within its scope.
   * Specify "false" for non-modal cases to contain the overlay spinner within desired scope and not whole page.
   * @default 'true'
   */
  @Input()
  get isModal(): boolean {
    return this.#isModal();
  }

  set isModal(isModal: boolean) {
    this.#isModal.set(isModal);
  }

  /**
   * Optional message to be shown below the spinner. It can be used to
   * report progress details.
   */
  @Input()
  get progressDetails(): string {
    return this.#progressDetails();
  }

  set progressDetails(progressDetails: string) {
    this.#progressDetails.set(progressDetails);
  }

  /**
   * Optional flag, when set to true an Action button will be rendered below the spinner and
   * the progress details text. For example, this can be used to render a "cancel" button
   * below the spinner.
   */
  @Input()
  get showActionButton(): boolean {
    return this.#showActionButton();
  }

  set showActionButton(showActionButton: boolean) {
    this.#showActionButton.set(showActionButton);
  }

  /**
   * The label of the action button. Applicable only when showActionButton is set to True.
   */
  @Input()
  get actionButtonLabel(): string {
    return this.#actionButtonLabel();
  }

  set actionButtonLabel(actionButtonLabel: string) {
    this.#actionButtonLabel.set(actionButtonLabel);
  }

  invokeAction(): void {
    this.actionClick.next();
  }
}
