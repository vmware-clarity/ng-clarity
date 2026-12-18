/**
 * Generated bundle index. Do not edit.
 */
import * as i0 from "@angular/core";
import { AfterContentChecked, AfterContentInit, AfterViewInit, ElementRef, EventEmitter, Injector, NgZone, OnChanges, OnDestroy, OnInit, Renderer2, TemplateRef, Type } from "@angular/core";
import { Observable, Subscription } from "rxjs";
import * as i8 from "@clr/angular/utils";
import { ClrCommonStringsService, IfExpandService } from "@clr/angular/utils";
import * as i6 from "@angular/common";
import * as i7 from "@clr/angular/icon";
export declare enum ClrSelectedState {
  UNSELECTED = 0,
  SELECTED = 1,
  INDETERMINATE = 2
}
type AsyncArray<T> = T[] | null | undefined | Promise<T[] | null | undefined> | Observable<T[] | null | undefined>;
declare class TreeFocusManagerService<T> {
  rootNodeModels: TreeNodeModel<T>[];
  private focusedNodeId?;
  private _focusRequest;
  private _focusChange;
  get focusRequest(): Observable<string>;
  get focusChange(): Observable<string>;
  focusNode(model: TreeNodeModel<T> | null): void;
  broadcastFocusedNode(nodeId: string): void;
  focusParent(model: TreeNodeModel<T>): void;
  focusFirstVisibleNode(): void;
  focusLastVisibleNode(): void;
  focusNodeAbove(model: TreeNodeModel<T>): void;
  focusNodeBelow(model: TreeNodeModel<T>): void;
  focusNodeStartsWith(searchString: string, model: TreeNodeModel<T>): void;
  private findSiblings;
  private findLastVisibleInNode;
  private findNextFocusable;
  private findLastVisibleInTree;
  private findNodeAbove;
  private findNodeBelow;
  private findDescendentNodeStartsWith;
  private findSiblingNodeStartsWith;
  private findRootNodeStartsWith;
  private findNodeStartsWith;
  private findClosestNodeStartsWith;
  static ɵfac: i0.ɵɵFactoryDeclaration<TreeFocusManagerService<any>, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
export declare class ClrTreeNodeLink implements AfterContentChecked {
  private el;
  tabindex: number;
  private readonly _active;
  constructor(el: ElementRef<HTMLElement>);
  get active(): boolean;
  ngAfterContentChecked(): void;
  activate(): void;
  private updateActive;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrTreeNodeLink, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrTreeNodeLink, ".clr-treenode-link", never, {}, {}, never, never, false, never>;
}
export declare class ClrTreeNode<T> implements OnInit, AfterContentInit, AfterViewInit, OnDestroy {
  private platformId;
  featuresService: TreeFeaturesService<T>;
  expandService: IfExpandService;
  commonStrings: ClrCommonStringsService;
  private focusManager;
  private elementRef;
  private injector;
  expandable: boolean | undefined;
  selectedChange: EventEmitter<ClrSelectedState>;
  expandedChange: EventEmitter<boolean>;
  STATES: typeof ClrSelectedState;
  nodeId: string;
  contentContainerTabindex: number;
  _model: TreeNodeModel<T>;
  /**
   * Set when Angular adds the children (see the template): once the node is rendered, and only when animations are
   * enabled, as Angular calls `animate.enter` handlers only then. Never set under `provideNoopAnimations()`, which
   * Angular's `animate.enter` does not honour.
   */
  protected animatesChildren: boolean;
  protected readonly noopAnimations: boolean;
  /** The latest expand or collapse of the children, so that an earlier one does not start its animation after it. */
  private childrenHeightChange?;
  private bulkChange;
  private skipAnimation;
  private skipEmitChange;
  private typeAheadKeyBuffer;
  private typeAheadKeyEvent;
  private subscriptions;
  private contentContainer;
  private children;
  private readonly treeNodeLinks;
  constructor(platformId: any, parent: ClrTreeNode<T>, featuresService: TreeFeaturesService<T>, expandService: IfExpandService, commonStrings: ClrCommonStringsService, focusManager: TreeFocusManagerService<T>, elementRef: ElementRef<HTMLElement>, injector: Injector);
  get disabled(): boolean;
  set disabled(value: boolean);
  get selected(): ClrSelectedState | boolean;
  set selected(value: ClrSelectedState | boolean);
  get expanded(): boolean;
  set expanded(value: boolean);
  set clrForTypeAhead(value: string | null | undefined);
  get ariaSelected(): boolean | null;
  get treeNodeLink(): ClrTreeNodeLink;
  get isModelLoading(): boolean;
  set isModelLoading(value: boolean);
  /** @deprecated No longer used: the children animate without Angular animations. To be removed in a future major version. */
  get childrenAnimationState(): string;
  private get isParent();
  _selectedStateChange(state: ClrSelectedState): void;
  ngOnInit(): void;
  ngAfterContentInit(): void;
  ngAfterViewInit(): void;
  ngOnDestroy(): void;
  isExpandable(): boolean;
  isSelectable(): boolean;
  /**
   * Expands this node and every expandable node below it, without animation. Disabled nodes are left untouched.
   * Descendants added afterwards, including lazy-loaded children, come in expanded until any node of the subtree
   * gets collapsed.
   */
  expandDescendants(): void;
  /**
   * Collapses this node and every node below it, without animation. Disabled nodes are left untouched.
   */
  collapseDescendants(): void;
  _setExpandedInBulk(expanded: boolean): void;
  _takeTabStop(): void;
  focusTreeNode(): void;
  broadcastFocusOnContainer(): void;
  onKeyDown(event: KeyboardEvent): void;
  private reclaimTabStop;
  private setTabIndex;
  private checkTabIndex;
  private toggleExpandOrTriggerDefault;
  private expandOrFocusFirstChild;
  private collapseOrFocusParent;
  private triggerDefaultAction;
  /** Animates the children to their new height, or settles them at once on a bulk change, replacing the earlier change. */
  private animateChildrenHeight;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrTreeNode<any>, [null, {
    optional: true;
    skipSelf: true;
  }, null, null, null, null, null, null]>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrTreeNode<any>, "clr-tree-node", never, {
    "expandable": {
      "alias": "clrExpandable";
      "required": false;
    };
    "disabled": {
      "alias": "clrDisabled";
      "required": false;
    };
    "selected": {
      "alias": "clrSelected";
      "required": false;
    };
    "expanded": {
      "alias": "clrExpanded";
      "required": false;
    };
    "clrForTypeAhead": {
      "alias": "clrForTypeAhead";
      "required": false;
    };
  }, {
    "selectedChange": "clrSelectedChange";
    "expandedChange": "clrExpandedChange";
  }, ["treeNodeLinks"], ["*", "clr-tree-node", "[clrIfExpanded]"], false, never>;
}
export declare abstract class TreeNodeModel<T> {
  nodeId: string;
  expanded: boolean;
  _descendantsExpanded: boolean;
  _node: ClrTreeNode<T> | null;
  model: T | null;
  textContent: string;
  readonly selected: import("@angular/core").WritableSignal<ClrSelectedState>;
  private readonly _loading;
  private readonly _disabled;
  abstract parent: TreeNodeModel<T> | null;
  abstract children: TreeNodeModel<T>[];
  get loading(): boolean;
  set loading(isLoading: boolean);
  get _loadedChildren(): TreeNodeModel<T>[];
  get disabled(): boolean;
  set disabled(value: boolean);
  destroy(): void;
  _setExpandedRecursive(expanded: boolean): void;
  _isInExpandedSubtree(): boolean;
  setSelected(state: ClrSelectedState, propagateUp: boolean, propagateDown: boolean): void;
  toggleSelection(propagate: boolean): void;
  _clearExpandedSubtree(): void;
  _updateSelectionFromChildren(): void;
  private setSelectedState;
  private computeSelectionStateFromChildren;
}
export declare class RecursiveTreeNodeModel<T> extends TreeNodeModel<T> {
  private getChildren;
  model: T;
  parent: RecursiveTreeNodeModel<T> | null;
  private subscription?;
  private childrenFetched;
  private destroyed;
  private readonly _children;
  constructor(model: T, parent: RecursiveTreeNodeModel<T> | null, getChildren: (node: T) => AsyncArray<T> | undefined);
  get children(): RecursiveTreeNodeModel<T>[];
  set children(value: RecursiveTreeNodeModel<T>[]);
  get _loadedChildren(): RecursiveTreeNodeModel<T>[];
  destroy(): void;
  clearChildren(): void;
  fetchChildren(): void;
  private wrapChildren;
}
export interface ClrRecursiveForOfContext<T> {
  $implicit: T;
  clrModel: TreeNodeModel<T>;
}
export declare class ClrRecursiveForOf<T> implements OnChanges {
  private template;
  private featuresService;
  nodes: T | T[];
  /**
   * Called to get the children of a node. The children of a node are fetched once, when the node first reads them,
   * and again only after the node is collapsed (lazy trees) or new root nodes are set. The function is not tracked:
   * a signal that it reads does not refresh the tree, so set new `clrRecursiveForOf` nodes to refetch.
   */
  getChildren: (node: T) => AsyncArray<T>;
  constructor(template: TemplateRef<ClrRecursiveForOfContext<T>>, featuresService: TreeFeaturesService<T>);
  ngOnChanges(): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrRecursiveForOf<any>, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrRecursiveForOf<any>, "[clrRecursiveFor][clrRecursiveForOf]", never, {
    "nodes": {
      "alias": "clrRecursiveForOf";
      "required": false;
    };
    "getChildren": {
      "alias": "clrRecursiveForGetChildren";
      "required": false;
    };
  }, {}, never, never, false, never>;
}
interface TreeRecursion<T> {
  template: TemplateRef<ClrRecursiveForOfContext<T>>;
  root: RecursiveTreeNodeModel<T>[];
}
declare class TreeFeaturesService<T> {
  _allExpanded: boolean;
  private readonly _selectable;
  private readonly _eager;
  private readonly _recursion;
  get selectable(): boolean;
  set selectable(value: boolean);
  get eager(): boolean;
  set eager(value: boolean);
  get recursion(): TreeRecursion<T> | undefined;
  set recursion(value: TreeRecursion<T> | undefined);
  static ɵfac: i0.ɵɵFactoryDeclaration<TreeFeaturesService<any>, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
export declare class ClrTree<T> implements AfterContentInit, OnDestroy {
  featuresService: TreeFeaturesService<T>;
  private focusManagerService;
  private renderer;
  private el;
  private rootNodes;
  private rootModels;
  private subscriptions;
  private _isMultiSelectable;
  constructor(featuresService: TreeFeaturesService<T>, focusManagerService: TreeFocusManagerService<T>, renderer: Renderer2, el: ElementRef<HTMLElement>, ngZone: NgZone);
  set lazy(value: boolean);
  get isMultiSelectable(): boolean;
  ngAfterContentInit(): void;
  ngOnDestroy(): void;
  /**
   * Expands every expandable node of the tree, without animation. Disabled nodes are left untouched.
   * Nodes added to the tree afterwards, including lazy-loaded children, come in expanded until any node gets collapsed.
   */
  expandAll(): void;
  /**
   * Collapses every node of the tree, without animation. Disabled nodes are left untouched.
   */
  collapseAll(): void;
  private setAllExpanded;
  private reclaimTabStop;
  private setMultiSelectable;
  private setRootNodes;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrTree<any>, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrTree<any>, "clr-tree", never, {
    "lazy": {
      "alias": "clrLazy";
      "required": false;
    };
  }, {}, ["rootNodes"], ["*"], false, never>;
}
declare class RecursiveChildren<T> {
  featuresService: TreeFeaturesService<T>;
  private expandService;
  parent?: TreeNodeModel<T>;
  children?: TreeNodeModel<T>[];
  subscription?: Subscription;
  role: string | null;
  private contexts;
  constructor(featuresService: TreeFeaturesService<T>, expandService: IfExpandService);
  ngAfterContentInit(): void;
  shouldRender(): boolean | undefined;
  getContext(node: TreeNodeModel<T>): ClrRecursiveForOfContext<T>;
  ngOnDestroy(): void;
  private setAriaRoles;
  static ɵfac: i0.ɵɵFactoryDeclaration<RecursiveChildren<any>, [null, {
    optional: true;
  }]>;
  static ɵcmp: i0.ɵɵComponentDeclaration<RecursiveChildren<any>, "clr-recursive-children", never, {
    "parent": {
      "alias": "parent";
      "required": false;
    };
    "children": {
      "alias": "children";
      "required": false;
    };
  }, {}, never, never, false, never>;
}
export declare const CLR_TREE_VIEW_DIRECTIVES: Type<any>[];
export declare class ClrTreeViewModule {
  constructor();
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrTreeViewModule, never>;
  static ɵmod: i0.ɵɵNgModuleDeclaration<ClrTreeViewModule, [typeof ClrTree, typeof ClrTreeNode, typeof ClrRecursiveForOf, typeof ClrTreeNodeLink, typeof RecursiveChildren], [typeof i6.CommonModule, typeof i7.ClrIcon, typeof i8.ClrLoadingModule], [typeof ClrTree, typeof ClrTreeNode, typeof ClrRecursiveForOf, typeof ClrTreeNodeLink]>;
  static ɵinj: i0.ɵɵInjectorDeclaration<ClrTreeViewModule>;
}
export declare class DeclarativeTreeNodeModel<T> extends TreeNodeModel<T> {
  parent: DeclarativeTreeNodeModel<T> | null;
  private readonly _children;
  constructor(parent: DeclarativeTreeNodeModel<T> | null);
  get children(): DeclarativeTreeNodeModel<T>[];
  set children(value: DeclarativeTreeNodeModel<T>[]);
  destroy(): void;
  _addChild(child: DeclarativeTreeNodeModel<T>): void;
  _removeChild(child: DeclarativeTreeNodeModel<T>): void;
}
export type { AsyncArray, TreeRecursion };