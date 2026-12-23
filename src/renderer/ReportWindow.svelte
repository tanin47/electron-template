<script lang="ts">
  import { onMount } from 'svelte'
  import type { PendingReport } from '../common/types'
  import { track } from './tracking'
  import './assets/phosphor/regular/style.css'
  import './app.css'

  const EMAIL_KEY = 'reportEmail'

  let report = $state<PendingReport | null>(null)
  let messageInput = $state<HTMLTextAreaElement>()
  let email = $state(localStorage.getItem(EMAIL_KEY) ?? '')
  let message = $state('')
  let sending = $state(false)
  let sent = $state(false)
  let sendError = $state<string | null>(null)
  let title = $derived(report?.error === null ? 'Send feedback' : 'Report this error')

  onMount(async () => {
    report = await window.electrontemplate.getErrorReport()
  })

  $effect(() => {
    messageInput?.focus()
  })

  $effect(() => {
    document.title = title
  })

  function rememberEmail(value: string | null): void {
    if (value === null) localStorage.removeItem(EMAIL_KEY)
    else localStorage.setItem(EMAIL_KEY, value)
  }

  function sendErrorText(error: unknown): string {
    const text = error instanceof Error ? error.message : String(error)
    return text.replace(/^Error invoking remote method '[^']+': (?:Error: )?/, '')
  }

  async function send(pending: PendingReport): Promise<void> {
    sending = true
    sendError = null
    const replyTo = email.trim() || null
    rememberEmail(replyTo)
    try {
      await window.electrontemplate.sendErrorReport({ ...pending, email: replyTo, message: message.trim() })
      sent = true
      track(pending.error === null ? 'feedback_sent' : 'error_report_sent')
    } catch (error) {
      sendError = sendErrorText(error)
    } finally {
      sending = false
    }
  }
</script>

{#if report}
  {@const pending = report}
  <form
    class="flex h-screen flex-col gap-4 p-5"
    onsubmit={(event) => {
      event.preventDefault()
      if (!sending && !sent) void send(pending)
    }}
  >
    <h3 class="flex items-center gap-2 text-lg font-semibold">
      <i class="ph {pending.error === null ? 'ph-chat-circle-text' : 'ph-paper-plane-tilt'} text-xl"></i>{title}
    </h3>

    {#if sent}
      <p class="text-sm" data-testid="report-sent">Thanks! {pending.error === null ? 'Your feedback was sent.' : 'The report was sent.'} {#if email.trim() !== ''}We'll reply to {email.trim()} if we need more details.{/if}</p>
      <div class="mt-auto flex justify-end">
        <button type="button" class="btn btn-sm" onclick={() => window.close()}>Close</button>
      </div>
    {:else}
      {#if pending.error !== null}
      <div class="flex min-h-0 flex-1 flex-col gap-2">
        <textarea
          class="textarea textarea-xs min-h-24 w-full flex-1 resize-none whitespace-pre font-mono text-error"
          wrap="off"
          readonly
          value={pending.error}
          data-testid="report-error"
        ></textarea>
        <p class="text-xs opacity-60">The report includes the full error above, unmasked, along with your message and email if you add them.</p>
      </div>
      {/if}

      <label class="flex flex-col gap-1.5">
        <span class="text-xs opacity-70">Email (optional, so we can reply)</span>
        <input type="email" class="input input-sm w-full" placeholder="you@example.com" bind:value={email} data-testid="report-email" />
      </label>

      <label class="flex flex-col gap-1.5 {pending.error === null ? 'min-h-0 flex-1' : ''}">
        <span class="text-xs opacity-70">{pending.error === null ? 'What problem did you run into? What could we improve?' : 'Message (optional)'}</span>
        <textarea
          bind:this={messageInput}
          class="textarea textarea-sm w-full resize-none {pending.error === null ? 'min-h-40 flex-1' : 'h-24'}"
          placeholder={pending.error === null ? 'e.g. I wish I could…' : 'What were you trying to do?'}
          required={pending.error === null}
          bind:value={message}
          data-testid="report-message"
        ></textarea>
      </label>

      {#if sendError}
        <p class="select-text text-xs text-error" data-testid="report-failed">{sendError}</p>
      {/if}

      <div class="flex justify-end gap-2">
        <button type="button" class="btn btn-sm btn-ghost" onclick={() => window.close()}>Cancel</button>
        <button type="submit" class="btn btn-sm btn-neutral" disabled={sending}>
          {#if sending}
            <span class="loading loading-spinner loading-xs"></span>Sending
          {:else}
            <i class="ph ph-paper-plane-tilt text-base"></i>Send
          {/if}
        </button>
      </div>
    {/if}
  </form>
{/if}
