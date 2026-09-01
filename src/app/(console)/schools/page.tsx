'use client';

import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

import { RTButton } from '@/components/RTButton';
import {
  RTDataTable,
  RTTableCount,
  type RTColumn,
} from '@/components/RTDataTable';
import { RTField } from '@/components/RTField';
import { RTModal } from '@/components/RTModal';
import { RTNotice } from '@/components/RTNotice';
import { RTPageHeader } from '@/components/RTPageHeader';
import { RTPagination } from '@/components/RTPagination';
import { RTSearchInput } from '@/components/RTSearchInput';
import { RTSelect } from '@/components/RTSelect';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { School, SchoolInput, SchoolType } from '@/gql/type';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import {
  createSchool,
  deleteSchool,
  fetchSchools,
  updateSchool,
} from '@/lib/features/action';
import {
  SCHOOL_PAGE_SIZE,
  selectSchools,
} from '@/lib/features/slices/schoolsSlice';
import { formatRelative, pluralise } from '@/lib/features/utils/format';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';

const TYPE_LABELS: Record<SchoolType, string> = {
  PRIMARY: 'Primary',
  SECONDARY: 'Secondary',
  TERTIARY: 'Tertiary',
};

/** The "no filter" option's value; a Select item cannot be an empty string. */
const ALL_TYPES = 'ALL';

const EMPTY_FORM: SchoolInput = {
  name: '',
  location: '',
  type: 'SECONDARY',
  contact: '',
};

/** `null` is closed, `'new'` is registering, a school is editing that one. */
type FormTarget = School | 'new' | null;

export default function SchoolsPage() {
  const dispatch = useAppDispatch();
  const { items, total, isLoading, error } = useAppSelector(selectSchools);
  const [term, setTerm] = useState('');
  const debouncedTerm = useDebouncedValue(term.trim());
  const [typeFilter, setTypeFilter] = useState<SchoolType | ''>('');
  const [notice, setNotice] = useState<string | null>(null);

  const [formTarget, setFormTarget] = useState<FormTarget>(null);
  const [form, setForm] = useState<SchoolInput>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [deleting, setDeleting] = useState<School | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // The page is remembered against the filters it was chosen under, so a new
  // search or type starts again from the first page.
  const filters = `${debouncedTerm}|${typeFilter}`;
  const [paging, setPaging] = useState({ filters, page: 0 });
  const page = paging.filters === filters ? paging.page : 0;
  const setPage = (next: number) => setPaging({ filters, page: next });

  const load = useCallback(
    (pageIndex: number) =>
      dispatch(
        fetchSchools({
          limit: SCHOOL_PAGE_SIZE,
          offset: pageIndex * SCHOOL_PAGE_SIZE,
          ...(debouncedTerm ? { search: debouncedTerm } : {}),
          ...(typeFilter ? { type: typeFilter } : {}),
        }),
      ),
    [dispatch, debouncedTerm, typeFilter],
  );

  useEffect(() => {
    void load(page);
  }, [load, page]);

  const openForm = (target: Exclude<FormTarget, null>) => {
    setForm(
      target === 'new'
        ? EMPTY_FORM
        : {
            name: target.name,
            location: target.location,
            type: target.type,
            contact: target.contact,
          },
    );
    setFormError(null);
    setFormTarget(target);
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!formTarget) return;

    setIsSaving(true);
    setFormError(null);
    try {
      if (formTarget === 'new') {
        const school = await dispatch(createSchool(form)).unwrap();
        setNotice(`${school.name} was registered.`);
        // Alphabetical and paged, so the list is reloaded rather than guessed.
        void load(page);
      } else {
        const school = await dispatch(
          updateSchool({ id: formTarget.id, input: form }),
        ).unwrap();
        setNotice(`${school.name} was updated.`);
      }
      setFormTarget(null);
    } catch (message) {
      setFormError(
        typeof message === 'string' ? message : 'Unable to save this school.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const { message } = await dispatch(deleteSchool(deleting.id)).unwrap();
      setDeleting(null);
      setNotice(message);
      const nextPage = items.length === 1 && page > 0 ? page - 1 : page;
      if (nextPage !== page) setPage(nextPage);
      else void load(page);
    } catch (message) {
      setDeleteError(
        typeof message === 'string' ? message : 'Unable to remove this school.',
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const filtered = Boolean(debouncedTerm || typeFilter);

  const columns: RTColumn<School>[] = [
    {
      key: 'name',
      header: 'School',
      className: 'font-bold',
      cell: (school) => school.name,
    },
    { key: 'location', header: 'Location', cell: (school) => school.location },
    {
      key: 'type',
      header: 'Type',
      cell: (school) => (
        <Badge variant="secondary">{TYPE_LABELS[school.type]}</Badge>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      className: 'rt-numeric',
      cell: (school) => school.contact,
    },
    {
      key: 'updated',
      header: 'Updated',
      className: 'text-muted-foreground',
      cell: (school) => formatRelative(school.updatedAt),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'end' as const,
      cell: (school) => (
        <div className="flex justify-end gap-2">
          <RTButton
            variant="secondary"
            size="sm"
            onClick={() => openForm(school)}
          >
            <Pencil size={14} aria-hidden />
            Edit
          </RTButton>
          <RTButton
            variant="danger"
            size="sm"
            onClick={() => {
              setDeleteError(null);
              setDeleting(school);
            }}
          >
            <Trash2 size={14} aria-hidden />
            Delete
          </RTButton>
        </div>
      ),
    },
  ];

  return (
    <>
      <RTPageHeader
        title="Schools"
        description="The schools teachers choose from when they register in the teacher app."
        actions={
          <div className="flex flex-wrap items-center justify-end gap-3 sm:flex-nowrap">
            {/* `ALL` stands in for "no filter": a Select cannot hold an
                empty value. */}
            <Select
              value={typeFilter || ALL_TYPES}
              onValueChange={(value) =>
                setTypeFilter(value === ALL_TYPES ? '' : (value as SchoolType))
              }
            >
              <SelectTrigger
                aria-label="Filter by school type"
                className="h-10! w-[9.5rem] bg-card px-3"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_TYPES}>All types</SelectItem>
                <SelectItem value="PRIMARY">{TYPE_LABELS.PRIMARY}</SelectItem>
                <SelectItem value="SECONDARY">
                  {TYPE_LABELS.SECONDARY}
                </SelectItem>
                <SelectItem value="TERTIARY">{TYPE_LABELS.TERTIARY}</SelectItem>
              </SelectContent>
            </Select>
            <div className="w-[14rem] shrink-0">
              <RTSearchInput
                label="Search schools"
                placeholder="Name or location"
                value={term}
                onChange={setTerm}
              />
            </div>
            <RTButton className="shrink-0" onClick={() => openForm('new')}>
              <Plus size={16} aria-hidden />
              Add school
            </RTButton>
          </div>
        }
      />

      {error ? <RTNotice tone="error">{error}</RTNotice> : null}
      {notice ? (
        <RTNotice
          tone="success"
          action={
            <RTButton variant="ghost" size="sm" onClick={() => setNotice(null)}>
              Dismiss
            </RTButton>
          }
        >
          {notice}
        </RTNotice>
      ) : null}

      <RTDataTable<School>
        label="Schools"
        rows={items}
        rowKey={(school) => school.id}
        isLoading={isLoading}
        minWidth="48rem"
        columns={columns}
        toolbar={
          <RTTableCount>
            {isLoading && !items.length
              ? 'Loading…'
              : pluralise(total, 'school')}
          </RTTableCount>
        }
        empty={{
          title: filtered ? 'No school matches that' : 'No schools registered',
          description: filtered
            ? 'Try another name or location, or clear the type filter.'
            : 'Register a school with the button above and it becomes a choice in the teacher app’s signup.',
        }}
        footer={
          Math.ceil(total / SCHOOL_PAGE_SIZE) > 1 ? (
            <RTPagination
              page={page}
              pageCount={Math.ceil(total / SCHOOL_PAGE_SIZE)}
              onChange={setPage}
              disabled={isLoading}
              label="schools"
            />
          ) : null
        }
      />

      <RTModal
        open={Boolean(formTarget)}
        title={formTarget === 'new' ? 'Register a school' : 'Edit school'}
        onClose={() => setFormTarget(null)}
      >
        <form className="flex flex-col gap-4" onSubmit={handleSave}>
          <RTField
            label="School name"
            required
            placeholder="e.g. Mengo Senior School"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
          />
          <RTField
            label="Location"
            required
            placeholder="e.g. Kampala"
            value={form.location}
            onChange={(event) =>
              setForm({ ...form, location: event.target.value })
            }
          />
          <RTSelect
            label="School type"
            value={form.type}
            onValueChange={(type) => setForm({ ...form, type })}
            options={[
              { value: 'PRIMARY', label: 'Primary' },
              { value: 'SECONDARY', label: 'Secondary' },
              { value: 'TERTIARY', label: 'Tertiary' },
            ]}
          />
          <RTField
            label="Contact"
            required
            placeholder="Phone number or email"
            value={form.contact}
            onChange={(event) =>
              setForm({ ...form, contact: event.target.value })
            }
          />

          {formTarget && formTarget !== 'new' ? (
            <p className="text-[13px] text-(--rt-muted)">
              Teachers who already chose this school keep the name they signed
              up with.
            </p>
          ) : null}

          {formError ? <RTNotice tone="error">{formError}</RTNotice> : null}

          <div className="flex justify-end gap-2">
            <RTButton variant="secondary" onClick={() => setFormTarget(null)}>
              Cancel
            </RTButton>
            <RTButton type="submit" loading={isSaving}>
              {formTarget === 'new' ? 'Register school' : 'Save changes'}
            </RTButton>
          </div>
        </form>
      </RTModal>

      <RTModal
        open={Boolean(deleting)}
        title="Remove this school?"
        onClose={() => setDeleting(null)}
      >
        {deleting ? (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-(--rt-muted)">
              <span className="font-bold text-rt-text">{deleting.name}</span> (
              {deleting.location}) will no longer be offered at signup. Teachers
              and students who already chose it keep it on their accounts.
            </p>

            {deleteError ? (
              <RTNotice tone="error">{deleteError}</RTNotice>
            ) : null}

            <div className="flex justify-end gap-2">
              <RTButton variant="secondary" onClick={() => setDeleting(null)}>
                Cancel
              </RTButton>
              <RTButton
                variant="danger"
                loading={isDeleting}
                onClick={handleDelete}
              >
                Remove school
              </RTButton>
            </div>
          </div>
        ) : null}
      </RTModal>
    </>
  );
}
