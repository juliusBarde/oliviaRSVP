import { useId, useRef, useState, type KeyboardEvent, type Ref } from 'react'
import type { Guest } from '../types/rsvp'

interface GuestNameInputProps {
  inputRef: Ref<HTMLInputElement>
  error?: string
  guests: Guest[]
  onSelect: (guest: Guest | null) => void
}

export function GuestNameInput({ inputRef, error, guests, onSelect }: GuestNameInputProps) {
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const listId = useId()
  const listRef = useRef<HTMLUListElement>(null)
  const matches = query.trim()
    ? guests.filter((guest) => guest.fullName.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
    : []
  const showResults = isOpen && query.trim().length > 0

  function choose(guest: Guest) {
    setQuery(guest.fullName)
    onSelect(guest)
    setIsOpen(false)
    setActiveIndex(-1)
  }

  function moveActive(index: number) {
    setActiveIndex(index)
    listRef.current?.children[index]?.scrollIntoView({ block: 'nearest' })
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape' && isOpen) {
      setIsOpen(false)
      setActiveIndex(-1)
    } else if (event.key === 'ArrowDown' && matches.length > 0) {
      event.preventDefault()
      setIsOpen(true)
      moveActive(Math.min(activeIndex + 1, matches.length - 1))
    } else if (event.key === 'ArrowUp' && matches.length > 0) {
      event.preventDefault()
      setIsOpen(true)
      moveActive(activeIndex < 0 ? matches.length - 1 : Math.max(activeIndex - 1, 0))
    } else if (event.key === 'Enter' && showResults && activeIndex >= 0) {
      event.preventDefault()
      choose(matches[activeIndex])
    }
  }

  return (
    <div>
      <label htmlFor="full-name" className="mb-2 block text-sm font-medium">
        Full name
      </label>
      <div className="relative" onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false)
          setActiveIndex(-1)
        }
      }}>
        <input
          ref={inputRef}
          id="full-name"
          name="fullName"
          type="text"
          role="combobox"
          autoComplete="off"
          required
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value)
            onSelect(null)
            setActiveIndex(-1)
            setIsOpen(true)
          }}
          onKeyDown={handleKeyDown}
          aria-autocomplete="list"
          aria-expanded={showResults && matches.length > 0}
          aria-controls={showResults && matches.length > 0 ? listId : undefined}
          aria-activedescendant={showResults && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'full-name-hint full-name-error' : 'full-name-hint'}
          className="field aria-invalid:border-error"
        />
        {showResults && matches.length > 0 && (
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label="Matching guest names"
            className="absolute z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-field bg-card shadow-lg"
          >
            {matches.map((guest, index) => (
              <li
                key={guest.id}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === activeIndex}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(guest)}
                className={`flex min-h-12 cursor-pointer items-center px-4 py-3 text-sm hover:bg-paper ${index === activeIndex ? 'bg-paper' : ''}`}
              >
                {guest.fullName}
              </li>
            ))}
          </ul>
        )}
        {showResults && matches.length === 0 && (
          <p role="status" className="absolute z-10 mt-1 w-full rounded-lg border border-field bg-card px-4 py-3 text-sm text-muted shadow-lg">
            We couldn’t find your name. Please contact the family.
          </p>
        )}
      </div>
      <p id="full-name-hint" className="mt-2 text-sm text-muted">
        Start typing, then select your name from the list.
      </p>
      {error && (
        <p id="full-name-error" role="alert" className="mt-2 text-sm text-error">
          {error}
        </p>
      )}
    </div>
  )
}
