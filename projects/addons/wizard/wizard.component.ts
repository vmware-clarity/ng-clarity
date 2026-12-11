/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import type { QueryList } from '@angular/core';
import {
  AfterContentInit,
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Inject,
  Input,
  linkedSignal,
  OnDestroy,
  OnInit,
  Optional,
  Output,
  Signal,
  signal,
  ViewChild,
  ViewChildren,
  WritableSignal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ZoomLevel, zoomLevelOf, ZoomLevelService } from '@clr/addons/a11y';
import { PropertyViewBuilder } from '@clr/addons/property-view';
import {
  CloseHandler,
  formatError,
  InjectPropertiesResult,
  modalServiceToken,
  ModelChange,
  RelevanceService,
  Step,
  StepContainer,
  StepInternal,
  StepValidationState,
  WizardFooterConfig,
  WorkflowConfigurationService,
  WorkflowModel,
  WorkflowModelManager,
  WorkflowModelMonitor,
} from '@clr/addons/var';
import { WorkflowStrings } from '@clr/addons/workflow/strings';
import { ClarityIcons, dotCircleIcon } from '@clr/angular/icon';
import type { ClrWizard } from '@clr/angular/wizard';
import { combineLatest, Observable, of, ReplaySubject, Subject, Subscription } from 'rxjs';
import { filter, map, switchMap, take, tap } from 'rxjs/operators';

import { SummaryComponent } from './summary/summary.component';
import { SummaryModel } from './summary/summary.model';

/**
 * Component used to render the composition of wizard page components and apply the base
 * wizard workflow provided by the clarity wizard component.
 */
@Component({
  selector: 'appfx-wizard',
  // Eager: the wizard hosts consumer step components and reads their step models, which consumers change directly.
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  templateUrl: 'wizard.component.html',
  styleUrls: ['wizard.component.scss'],
  providers: [RelevanceService, WorkflowModelManager],
})
export class WizardComponent implements OnInit, OnDestroy, AfterViewInit, AfterContentInit {
  /**
   * The wizard title. It's mandatory.
   */
  @Input() title!: string;

  /**
   * Object containing callback methods that will be invoked when the Wizard is Finished or Cancelled.
   * onSubmit is invoked when the user clicks the Finish button.
   * onCancel is invoked when the user clicks Cancel or X (close) button.
   * You can perform the actions you want there (i.e. modify something).
   * Wizard will wait for the successful result and then will close.
   * If there is an error, it will be displayed in the wizard that will remain open.
   */
  @Input() closeHandler!: CloseHandler;

  /**
   * Optional footer configuration. The component specified in {@link WizardFooterConfig.componentClass}
   * is rendered in the wizard footer before the action buttons.
   * The wizard injects the current step, all steps, and the {@link WorkflowModel} whenever the active step changes.
   */
  @Input() footer?: WizardFooterConfig;

  /**
   * Clarity Wizard size - 'md', 'lg', 'xl' and 'full-screen'.
   * Default is 'lg'.
   */
  @Input() size = 'lg';

  /**
   * Emits when {@link opened} input is changed.
   */
  @Output() openedChange = new EventEmitter<boolean>();

  /**
   * Dispatches when any of the workflow state's variables changes.
   */
  @Output() onModelChange: EventEmitter<ModelChange[]> = new EventEmitter<ModelChange[]>();

  /**
   * Dispatched when the wizard is finishing via the Finish button.
   * You can perform the actions you want there (i.e modify or create something)
   */
  @Output() onFinish: EventEmitter<void> = new EventEmitter<void>();

  /**
   * Dispatched when the wizard is closed (in all three cases: via the close button
   * or the cancel button or the finish button)
   */
  @Output() onClose: EventEmitter<Reason> = new EventEmitter<Reason>();

  ZoomLevel = ZoomLevel;
  showNav = false;

  protected closeHandlerValidationState = new StepValidationState();

  @ViewChild('wizard', { static: true }) private wizard!: ClrWizard;

  @ViewChild(WorkflowModelMonitor, { static: false }) private debugPopup?: WorkflowModelMonitor;

  @ViewChildren(StepContainer) private pagesContainers!: QueryList<StepContainer>;

  private awaitingWizardPageOnLoad$: ReplaySubject<StepInternal> = new ReplaySubject(Infinity);
  private componentAfterViewInit$: Subject<void> = new Subject();
  private subscriptions = new Subscription();
  private retrySubscription?: Subscription;
  private summaryStep?: StepInternal;
  private readonly managerLoading: Signal<boolean>;

  readonly #loading = signal(false);
  // Not equal to itself, so that setting the same array again re-renders the steps whose fields changed in place.
  readonly #pages = signal<StepInternal[]>([], { equal: () => false });
  readonly #activeStep = signal<StepInternal | undefined>(undefined);
  readonly #activePage = signal<StepContainer | undefined>(undefined);
  readonly #activeStepIndex = signal(1);
  // An assigned level holds until the next zoom change.
  readonly #zoomLevel: WritableSignal<ZoomLevel | undefined>;
  readonly #footerComponentInputs = signal<Record<string, unknown>>({});
  readonly #errorActivatingStep = signal(false);
  readonly #busy = signal(false);
  #opened: boolean = true;
  #wizardModel: any;

  constructor(
    private cdr: ChangeDetectorRef,
    public modelMgr: WorkflowModelManager,
    private relevanceService: RelevanceService,
    public configService: WorkflowConfigurationService,
    public workflowStrings: WorkflowStrings,
    @Optional() private zoomLevelService?: ZoomLevelService,
    /**
     * openModalComponent = undefined - Wizard is used without ModalService
     * openModalComponent = true  - opened using ModalService.openModalComponent API
     * openModalComponent = false - opened using ModalService.openModal API
     */
    @Inject(modalServiceToken) @Optional() openModalComponent?: boolean
  ) {
    if (openModalComponent === false) {
      // This means that the Wizard was opened using ModalService, but using wrong method.
      throw new Error('AppFx Wizard must be opened using ModalService.openModalComponent method.');
    }

    this.managerLoading = toSignal(modelMgr.loading$, { initialValue: false });
    this.#zoomLevel = linkedSignal(zoomLevelOf(zoomLevelService));
    this.subscriptions.add(relevanceService.onStepRelevanceChange$().subscribe(() => this.#pages.set(this.#pages())));

    ClarityIcons.addIcons(dotCircleIcon);
  }

  /** Shows the loading indicator while true. The component never changes it; `isLoading` also covers its own loading. */
  @Input()
  get loading(): boolean {
    return this.#loading();
  }

  set loading(loading: boolean) {
    this.#loading.set(loading);
  }

  /**
   * The descriptions of the pages that are visualized.
   */
  get pages(): Step[] {
    return this.#pages();
  }

  @Input()
  set pages(value: Step[]) {
    if (value && value.some(step => !!step.summary)) {
      // if at least one step has summary defined, append summary page.
      this.appendSummaryPage(value);
      this.subscriptions.add(
        this.relevanceService.onStepRelevanceChange$().subscribe(() => {
          this.recalculateSummaryPageSkipState();
        })
      );
    }

    this.relevanceService.steps = value;
    this.subscriptions.add(
      this.relevanceService
        .checkComplete$()
        .pipe(take(1))
        .subscribe((steps: Step[]) => {
          this.#pages.set(steps);
          this.modelMgr.steps = steps;
          this.recalculateSummaryPageSkipState();
        })
    );
  }

  get currentZoomLevel(): ZoomLevel | undefined {
    return this.#zoomLevel();
  }

  set currentZoomLevel(zoomLevel: ZoomLevel | undefined) {
    this.#zoomLevel.set(zoomLevel);
  }

  get pagesInternal(): StepInternal[] {
    return this.#pages();
  }

  /** Inputs of the footer component. Assign a new object: changing it in place does not render. */
  get footerComponentInputs(): Record<string, unknown> {
    return this.#footerComponentInputs();
  }

  set footerComponentInputs(inputs: Record<string, unknown>) {
    this.#footerComponentInputs.set(inputs);
  }

  get activeStepIndex(): number {
    return this.#activeStepIndex();
  }

  set activeStepIndex(index: number) {
    this.#activeStepIndex.set(index);
  }

  /**
   * You can supply here any structure you like. As long as it has the
   * needed properties to inject to the page models and eject back from
   * the page models.
   *
   * If not specified, the pages will simply stay disconnected from each other,
   * so you would need other means of communication between them.
   */
  get wizardModel(): WorkflowModel {
    return this.#wizardModel;
  }

  @Input()
  set wizardModel(value: WorkflowModel) {
    this.#wizardModel = value;
    this.modelMgr.model = value;
  }

  /**
   * Open/close the wizard. Default value is `true`.
   * If the wizard is closed and then re-opened again, the wizard is reset.
   *
   * This input should not be set when the wizard is opened through the ModalService.
   * Its primary use case is when the wizard is used outside vSphere UI.
   */
  get opened(): boolean {
    return this.#opened;
  }

  @Input()
  set opened(value: boolean) {
    if (!this.#opened && value) {
      // The wizard was closed and is re-opened.
      this.reset();
    }
    this.#opened = value;
    this.openedChange.next(value);
  }

  // Accessible from the component HTML
  get isLoading(): boolean {
    return (
      this.loading || // explicitly set as busy
      this.#busy() || // committing a step or closing
      this.managerLoading() || // injecting properties into a step
      this.relevanceService.loading || // check if relevanceCheck computation in progress
      // additionally inspect pages containers and see if any one is loading
      (!!this.pagesContainers &&
        this.pagesContainers.some(
          (value: StepContainer) => !!value.step.modelInstance && !!value.step.modelInstance.loading
        ))
    );
  }

  get pageProgressDetails(): string {
    return this.#activeStep()?.modelInstance?.progressStatus || '';
  }

  get showProgressCancelButton(): boolean {
    return typeof this.#activeStep()?.modelInstance?.cancelableValidation?.cancelValidation === 'function';
  }

  get cancelValidationButtonLabel(): string {
    return this.#activeStep()?.modelInstance?.cancelableValidation?.cancelButtonLabel || '';
  }

  get isSignPostOpen(): boolean {
    return !!(this.debugPopup && this.debugPopup.isOpen);
  }

  get isNextButtonDisabled(): boolean {
    const activePage = this.#activePage();
    return this.isLoading || this.#errorActivatingStep() || (activePage ? !activePage.readyToComplete : false);
  }

  cancelPageValidation(): void {
    const cancelableValidation = this.#activeStep()?.modelInstance?.cancelableValidation;
    if (typeof cancelableValidation?.cancelValidation === 'function') {
      cancelableValidation.cancelValidation();
    }
  }

  ngOnInit(): void {
    this.subscriptions.add(
      this.modelMgr.onModelChange$.subscribe((changes: ModelChange[]) => {
        this.onModelChange.emit(changes);
        this.invalidateNextSteps();
      })
    );
  }

  ngOnDestroy() {
    this.pages = [];
    this.#activeStep.set(undefined);
    this.subscriptions.unsubscribe();
    this.unsubscribeRetry();
    this.relevanceService.destroy();
    this.modelMgr.destroy();
  }

  ngAfterViewInit() {
    this.patchWizardNavigationService();
    if (this.pagesContainers.length) {
      // If relevance checks are fast enough (or there are no relevance checks), _pagesContainers will be initialized.
      this.componentAfterViewInit$.next();
    } else {
      // Relevance checks may take some time, wait for _pagesContainers to initialize
      this.pagesContainers.changes.pipe(take(1)).subscribe(() => this.componentAfterViewInit$.next());
    }
  }

  ngAfterContentInit() {
    // upon getting a wizard page onLoad signal and safely ensuring component has instantiated itself with `AppfxWizardPage`
    // elements in the template, only then activate the pending container
    this.subscriptions.add(
      combineLatest([this.componentAfterViewInit$, this.awaitingWizardPageOnLoad$])
        .pipe(
          filter(() => !!this.pagesContainers),
          switchMap(([, pendingStep]) => this.modelMgr.injectPropertiesToPendingStep(pendingStep))
        )
        .subscribe(result => {
          this.#errorActivatingStep.set(!!result.error);
          this.activatePendingContainer(result);
        })
    );
  }

  onWizardPageActivated(page: StepInternal) {
    this.showNav = false;
    this.awaitingWizardPageOnLoad$.next(page);
  }

  onWizardCommit(): void {
    this.commitActiveStep()
      .pipe(
        take(1),
        filter(isValid => isValid)
      )
      .subscribe(() => {
        if (this.wizard.navService.currentPageIsLast) {
          const close$ = this.closeHandler?.onSubmit?.() || of(Reason.finish);
          this.subscribeForFinishHandler(close$);
        } else {
          this.wizard.forceNext();
        }
      });
  }

  onWizardCancel() {
    if (!this.wizard) {
      return;
    }

    this.subscribeForCloseHandler(this.closeHandler?.onCancel?.() || of(Reason.cancel));
  }

  onWizardBack() {
    if (!this.wizard) {
      return;
    }

    // Hide the loading indicator of the current page, if any.
    const activeStep = this.#activeStep();
    if (activeStep?.modelInstance) {
      activeStep.modelInstance.loading = false;
    }

    this.wizard.navService.previous();
  }

  openStepNavPanel(): void {
    this.showNav = true;
  }

  private subscribeForFinishHandler(finish$: Observable<any>): void {
    this.#busy.set(true);
    finish$.subscribe({
      error: (error: unknown) => {
        this.#busy.set(false);
        if (error !== preventDisplayingWizardError) {
          this.closeHandlerValidationState.errors = [
            formatError(error).data.message || this.workflowStrings.defaultWizardSubmitError,
          ];
        }
      },
      complete: () => {
        this.#busy.set(false);
        this.closeHandlerValidationState.errors = [];
        this.onFinish.emit();
        this.wizard.forceFinish();
        this.closeWizard(Reason.finish);
      },
    });
  }

  private subscribeForCloseHandler(close$: Observable<any>): void {
    this.#busy.set(true);
    close$.subscribe({
      error: (error: unknown) => {
        this.#busy.set(false);
        if (error !== preventDisplayingWizardError) {
          this.closeHandlerValidationState.errors = [
            formatError(error).data.message || this.workflowStrings.defaultWizardSubmitError,
          ];
        }
      },
      complete: () => {
        this.#busy.set(false);
        this.closeHandlerValidationState.errors = [];
        this.wizard.close();
        this.closeWizard(Reason.cancel);
      },
    });
  }

  private closeWizard(reason: Reason) {
    this.onClose.emit(reason);
  }

  private appendSummaryPage(steps: Step[]) {
    const summaryModel = new SummaryModel();
    this.summaryStep = {
      title: this.workflowStrings.summary.title,
      description: this.workflowStrings.summary.description,
      componentClass: SummaryComponent,
      model: () => {
        const propertyViewModelBuilder = new PropertyViewBuilder();
        const propertyViewModel = propertyViewModelBuilder.build();
        const categoryBuilder = propertyViewModelBuilder.generateAllCategory(''); // No title for category.
        const category = categoryBuilder.build();
        const sections = this.#pages().flatMap(step =>
          !step.isSkipped && step.summary
            ? [step.summary(categoryBuilder.section(step.title).title(step.navTitle || step.title), step.modelInstance)]
            : []
        );
        category.content = sections;
        propertyViewModel.categories = [category];
        summaryModel.data = propertyViewModel;
        return summaryModel;
      },
      instantiateLazy: true,
      recreateComponent: () => true,
    };
    steps.push(this.summaryStep);
  }

  private commitActiveStep(): Observable<boolean> {
    const activePage = this.#activePage();
    if (!activePage) {
      return of(false);
    }
    this.#busy.set(true);
    return activePage.onCommit().pipe(
      switchMap(isValid => {
        if (isValid) {
          this.modelMgr.ejectPropertiesFromCurrentStep(this.#activeStep());
          return this.relevanceService.checkComplete$().pipe(
            map(() => {
              return isValid;
            })
          );
        }
        return of(isValid);
      }),
      tap(() => {
        this.#busy.set(false);
        // Render pages that became relevant now, so the caller sees them when it checks for the last page.
        this.cdr.detectChanges();
      })
    );
  }

  private activatePendingContainer(result: InjectPropertiesResult): void {
    this.unsubscribeRetry();
    const pendingPage = this.pagesContainers.find((item: StepContainer) => item.step === result.pendingStep);

    if (pendingPage) {
      if (result.error) {
        this.retrySubscription = pendingPage.onRetry
          .pipe(take(1))
          .subscribe((step: StepInternal) => this.retryStepTransition(step));
      } else {
        this.#activeStep.set(result.pendingStep);
        this.#activeStepIndex.set(this.visiblePageIndex(result.pendingStep) + 1);
        this.#activePage.set(pendingPage);
        this.updateFooterComponent();
      }

      // Finally activate the container
      pendingPage.onActivate(result.error, result.stepModelChanges, result.recreateComponent);

      // Render the activated step now, so it is in the DOM as soon as the navigation call returns.
      this.cdr.detectChanges();
    }
  }

  private updateFooterComponent(): void {
    if (!this.footer?.componentClass) {
      return;
    }

    this.#footerComponentInputs.set({
      currentStep: this.#activeStep(),
      steps: this.#pages(),
      workflowModel: this.wizardModel,
    });
  }

  private retryStepTransition(step: StepInternal): void {
    this.onWizardPageActivated(step);
  }

  private invalidateNextSteps(): void {
    if (this.wizard.currentPage) {
      this.wizard.currentPage.completed = false;
      let nextPage = this.wizard.pageCollection.getNextPage(this.wizard.currentPage);
      while (nextPage) {
        nextPage.completed = false;
        nextPage = this.wizard.pageCollection.getNextPage(nextPage);
      }
    }
  }

  private unsubscribeRetry() {
    if (this.retrySubscription && !this.retrySubscription.closed) {
      this.retrySubscription.unsubscribe();
    }
  }

  private patchWizardNavigationService() {
    const navService = this.wizard.navService;
    const originalGoToFunction = navService.goTo;
    navService.goTo = (...args: [pageToGoToOrId: any, lazyComplete?: boolean | undefined]) => {
      const pages = this.wizard.pages.toArray();
      let firstIncompletePageIndex = pages.findIndex(p => !p.enabled) - 1;
      // if firstIncompletePageIndex is negative, Currently in last page, set firstIncompletePageIndex = pages.length - 1
      firstIncompletePageIndex = firstIncompletePageIndex < 0 ? pages.length - 1 : firstIncompletePageIndex;
      const activeContainerIndex = this.pagesContainers.toArray().indexOf(this.#activePage() as StepContainer);
      if (firstIncompletePageIndex === activeContainerIndex) {
        // When moving from incomplete step to previous steps, do not call commit
        originalGoToFunction.apply(navService, args);
      } else {
        this.commitActiveStep()
          .pipe(
            take(1),
            filter(isValid => isValid)
          )
          .subscribe(() => {
            originalGoToFunction.apply(navService, args);
          });
      }
    };
  }

  private visiblePageIndex(step: StepInternal | undefined): number {
    return this.#pages()
      .filter(page => !page.isSkipped)
      .indexOf(step as StepInternal);
  }

  /**
   * Reset the wizard. This means:
   * - recreate the page components
   * - reset page states (all pages are marked incomplete)
   * - first page is activated
   *
   * NOTE: Wizard and step models remain unchanged.
   */
  private reset(): void {
    if (this.wizard) {
      this.wizard.reset();
      // Pages stay empty until the first relevance check completes; that check still fills them in.
      if (this.pages.length) {
        // Recreate the pages.
        this.pages = this.pages.map(step => Object.assign({}, step));
      }
    }
  }

  private recalculateSummaryPageSkipState(): void {
    if (!this.summaryStep) {
      return;
    }
    const showDefaultPage =
      this.#pages() &&
      this.#pages().some((step: StepInternal) => {
        return !step.isSkipped && step.summary;
      });

    this.summaryStep.isSkipped = !showDefaultPage;
  }
}

/**
 * Reason for Wizard close.
 */
export enum Reason {
  /**
   * Wizard closed by clicking finish button.
   */
  finish = 'finish',
  /**
   * Wizard closed by clicking cancel button.
   */
  cancel = 'cancel',
}

/**
 * Result of Wizard Action passed to ModalRef.afterFinish()
 */
export interface WizardResult {
  /**
   * Reason for wizard close.
   * "finish" indicates wizard closed by clicking finish button.
   * "cancel" indicates wizard closed by clicking cancel button.
   */
  close: Reason;
}

/**
 * If this error is thrown from the closeHandler function, no error message will be displayed.
 * The wizard will remain open, and will be responsibility of the consumers to handle the error path.
 */
export const preventDisplayingWizardError = new Error('AppfxWizard error is not set.');
