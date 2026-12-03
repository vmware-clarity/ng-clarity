/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CLR_MUTATION_OPERATIONS_SCHEMA, CLR_PAGE_CONTEXT_SCHEMA } from '@clr/angular/ai';

import { INTERFACE_EXPORTS } from './interface.data';
import { INTERFACE_AREAS, InterfaceArea, InterfaceExport, InterfaceKind } from './interface.model';

interface AreaView extends InterfaceArea {
  exports: InterfaceExport[];
}

interface ReviewFlag {
  title: string;
  detail: string;
  names: string[];
}

const SCHEMAS: Record<string, unknown> = { CLR_PAGE_CONTEXT_SCHEMA, CLR_MUTATION_OPERATIONS_SCHEMA };
const KINDS: InterfaceKind[] = ['service', 'directive', 'module', 'interface', 'type', 'function', 'const', 'class'];
const LIBRARY_NAME = /\b(?:Clr|Resolved)[A-Z]\w*/g;

/** The public interface of @clr/angular/ai and its helpers in @clr/angular/utils, read from the sources, for review. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'clr-contextual-interface-demo',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './interface.demo.html',
  styleUrls: ['./interface.demo.scss'],
})
export class ContextualInterfaceDemo {
  readonly kinds = KINDS;
  readonly query = signal('');
  readonly kind = signal<InterfaceKind | ''>('');
  readonly pkg = signal<'' | '@clr/angular/ai' | '@clr/angular/utils'>('');
  readonly openSchema = signal<string | null>(null);

  readonly total = INTERFACE_EXPORTS.length;
  readonly counts = KINDS.map(kind => ({
    kind,
    count: INTERFACE_EXPORTS.filter(entry => entry.kind === kind).length,
  })).filter(entry => entry.count);
  readonly memberCount = INTERFACE_EXPORTS.reduce((sum, entry) => sum + (entry.members?.length ?? 0), 0);
  readonly flags = reviewFlags(INTERFACE_EXPORTS);

  readonly areas = computed<AreaView[]>(() => {
    const query = this.query().trim().toLowerCase();
    const kind = this.kind();
    const pkg = this.pkg();
    const shown = (entry: InterfaceExport) =>
      (!kind || entry.kind === kind) &&
      (!pkg || entry.packages.includes(pkg)) &&
      (!query ||
        entry.name.toLowerCase().includes(query) ||
        entry.doc.toLowerCase().includes(query) ||
        entry.members?.some(member => member.name.toLowerCase().includes(query)));
    return areasOf(INTERFACE_EXPORTS)
      .map(area => ({ ...area, exports: area.exports.filter(shown) }))
      .filter(area => area.exports.length);
  });

  readonly shownCount = computed(() => this.areas().reduce((sum, area) => sum + area.exports.length, 0));

  /** Whether `name`, or the export a `Type.member` name belongs to, has a card to link to. */
  isExported(name: string): boolean {
    return INTERFACE_EXPORTS.some(entry => entry.name === name.split('.')[0]);
  }

  schemaOf(name: string): string | null {
    return name in SCHEMAS ? JSON.stringify(SCHEMAS[name], null, 2) : null;
  }

  toggleSchema(name: string): void {
    this.openSchema.update(open => (open === name ? null : name));
  }

  /** Escaped, then backticks and fences as code and `{@link X}` as a link to X's card. */
  docHtml(doc: string): string {
    const escaped = doc.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return escaped
      .replace(/```\w*\n([\s\S]*?)```/g, (_, code) => `<pre>${code.trim()}</pre>`)
      .replace(/\{@link\s+([\w.]+)\s*\}/g, (_, name) => `<a href="#${name.split('.')[0]}"><code>${name}</code></a>`)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\n(?![^<]*<\/pre>)/g, ' ');
  }

  scrollTo(id: string): void {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  clearFilters(): void {
    this.query.set('');
    this.kind.set('');
    this.pkg.set('');
  }
}

function areasOf(entries: InterfaceExport[]): AreaView[] {
  const placed = new Set(INTERFACE_AREAS.flatMap(area => area.names));
  const last = INTERFACE_AREAS[INTERFACE_AREAS.length - 1];
  return INTERFACE_AREAS.map(area => {
    const named = area.names
      .map(name => entries.find(entry => entry.name === name))
      .filter((entry): entry is InterfaceExport => !!entry);
    const rest = area === last ? entries.filter(entry => !placed.has(entry.name)) : [];
    return { ...area, exports: [...named, ...rest] };
  });
}

/** What a reviewer should look at: names in two packages, library types a signature uses but nobody exports, missing docs. */
function reviewFlags(entries: InterfaceExport[]): ReviewFlag[] {
  const exported = new Set(entries.map(entry => entry.name));
  const unexported = new Set<string>();
  for (const entry of entries) {
    for (const signature of [entry.signature, ...(entry.members ?? []).map(member => member.signature)]) {
      for (const name of signature.match(LIBRARY_NAME) ?? []) {
        if (!exported.has(name)) {
          unexported.add(name);
        }
      }
    }
  }
  const flags: ReviewFlag[] = [
    {
      title: 'Exported from both packages',
      detail: 'The same symbol is importable from @clr/angular/ai and @clr/angular/utils.',
      names: entries.filter(entry => entry.packages.length > 1).map(entry => entry.name),
    },
    {
      title: 'Used in a signature but not exported',
      detail: 'Consumers see these types but cannot import them by name.',
      names: [...unexported],
    },
    {
      title: 'Members without documentation',
      detail: 'Public members with no doc comment.',
      names: entries.flatMap(entry =>
        (entry.members ?? []).filter(member => !member.doc).map(member => `${entry.name}.${member.name}`)
      ),
    },
    {
      title: 'Deprecated',
      detail: 'Marked @deprecated in the sources.',
      names: entries.filter(entry => entry.tags.some(tag => tag.name === 'deprecated')).map(entry => entry.name),
    },
  ];
  return flags.filter(flag => flag.names.length);
}
