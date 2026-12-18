/** The TypeScript API changes from @clr/angular v18 to v19 that the migration updates. */
export interface ConstructorChange {
    /** The number of constructor parameters in v18.5. Calls with another number of arguments are left alone. */
    readonly oldParameterCount: number;
    /** The positions of the v18.5 parameters that v19 no longer takes. */
    readonly removedIndexes: readonly number[];
}
/** Constructor parameters removed in v19, applied to `super(...)` in direct subclasses and to `new X(...)`. */
export declare const CONSTRUCTOR_CHANGES: Readonly<Record<string, ConstructorChange>>;
/** Lifecycle methods removed in v19. `super.<method>()` calls to them are removed from subclasses. */
export declare const REMOVED_LIFECYCLE_METHODS: Readonly<Record<string, readonly string[]>>;
/** Change detection helpers removed in v19. They need no replacement. */
export declare const REMOVED_HELPERS: readonly string[];
/** Animation helpers removed in v19. Their replacements are not one to one. */
export declare const REMOVED_ANIMATION_HELPERS: readonly string[];
