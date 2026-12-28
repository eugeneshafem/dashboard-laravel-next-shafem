'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { BottomBar } from '@/components/ui/BottomBar';
import { Button } from '@/components/ui/Button';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { DuplicateButton } from '@/components/ui/DuplicateButton';
import { EditHead } from '@/components/ui/EditHead';
import { IconButton } from '@/components/ui/IconButton';
import { LanguageTabs } from '@/components/ui/Tabs';
import { useToast } from '@/components/ui/Toasts';
import { Tooltip } from '@/components/ui/Tooltip';
import { TEXT } from '@/config/texts';
import { nameOf, type RecordState } from '@/hooks/useRecordForm';
import { pageCrumbs } from '@/lib/menu';
import type { Language } from '@/types/language';
import { CopyWindow } from './CopyWindow';

export type PageWords = {
  /** Heading of an empty form: «Нова характеристика». */
  create: string;
  saved: string;
  removed: string;
  /** «Видалити характеристику» — the name follows. With a question mark at the end the name is not added. */
  remove: string;
  /** «Характеристику скопійовано». Without it the record has no copies. */
  copied?: string;
  /** «версія характеристики» */
  whose?: string;
};

type RecordPageProps = {
  /** Address of the list. */
  list: string;
  /** Empty for a new record. */
  id?: string;
  /** The page is a copy that was just made. */
  isCopy?: boolean;
  words: PageWords;
  state: RecordState;
  /** Without it the record has no translations. */
  translated?: Language[];
  /** A long page: the languages stand in line with the buttons, and the line stays on top while scrolling. */
  isLong?: boolean;
  /** Page of a saved record in the shop. */
  shopLink?: { label: string; href: string };
  /** Visible heading on a phone. */
  hasMobileTitle?: boolean;
  /** Checks and stores the form. false: there are errors. */
  onSave: () => boolean;
  removeText?: string;
  /** The page has its own window about deleting. */
  onRemove?: () => void;
  /** The record cannot be deleted: the home page. */
  isPermanent?: boolean;
  children: ReactNode;
};

/** Frame of the edit pages of the catalogue: crumbs, languages, copy, delete and save. */
export function RecordPage({
  list,
  id,
  isCopy,
  words,
  state,
  translated,
  isLong,
  shopLink,
  hasMobileTitle,
  onSave,
  removeText,
  onRemove,
  isPermanent,
  children,
}: RecordPageProps) {
  const router = useRouter();
  const showToast = useToast();
  const [opened, setOpened] = useState<'remove' | 'copy'>();
  const close = () => setOpened(undefined);
  const name = nameOf(state.saved);

  useEffect(() => {
    if (isCopy && words.copied) showToast(words.copied);
    // Only once, when the copy opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** STUB: nothing is stored yet. BACKEND: create or update the record. */
  function save() {
    if (!onSave()) return false;
    showToast(words.saved);
    return true;
  }
  const submit = () => {
    if (save() && !id) router.push(list);
  };

  // BACKEND: the copy is made by the server, then its own page opens.
  const openCopy = () => router.push(`${list}/new?copy=${id}`);
  const duplicate = () => (state.isDirty ? setOpened('copy') : openCopy());
  const canCopy = Boolean(id && words.copied);

  const languages = translated && (
    <LanguageTabs value={state.language} onChange={state.setLanguage} translated={translated} />
  );
  const link = id && shopLink && { ...shopLink, icon: 'link' as const, target: '_blank', rel: 'noopener noreferrer' };

  const buttons = (
    <>
      {id && !isPermanent && (
        <Button variant="danger" icon="trash" onClick={onRemove ?? (() => setOpened('remove'))}>
          {TEXT.remove}
        </Button>
      )}
      {!id && (
        <Button variant="secondary" href={list}>
          {TEXT.cancel}
        </Button>
      )}
      <Button onClick={submit}>{TEXT.save}</Button>
    </>
  );

  return (
    <>
      <EditHead
        isSticky={isLong}
        crumbs={pageCrumbs(list, name || words.create)}
        backHref={list}
        hasMobileTitle={hasMobileTitle}
        mobileActions={
          canCopy && (
            <>
              {link && <IconButton {...link} iconSize={18} />}
              <IconButton icon="copy" iconSize={18} label="Дублювати" onClick={duplicate} />
            </>
          )
        }
        actions={
          <>
            {isLong && languages}
            {link && (
              <Tooltip text={link.label} placement="bottom">
                <IconButton {...link} title="" />
              </Tooltip>
            )}
            {canCopy && <DuplicateButton label="Дублювати" onClick={duplicate} />}
            {buttons}
          </>
        }
      />
      {isLong && languages ? <div className="lg:hidden">{languages}</div> : languages}
      {children}
      <BottomBar>
        <div className="flex grow gap-2.5 [&>*]:flex-1">{buttons}</div>
      </BottomBar>
      <ConfirmModal
        isOpen={opened === 'remove'}
        onClose={close}
        onConfirm={() => {
          showToast(words.removed);
          router.push(list);
        }}
        title={words.remove.endsWith('?') ? words.remove : `${words.remove} «${name}»?`}
        text={removeText}
      />
      <CopyWindow
        isOpen={opened === 'copy'}
        onClose={close}
        whose={words.whose}
        onSkip={openCopy}
        onSave={() => {
          close();
          if (save()) openCopy();
        }}
      />
    </>
  );
}
