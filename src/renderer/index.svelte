<script lang="ts">
  import './assets/phosphor/regular/style.css'
  import './app.css'

  let name = $state('')
  let excited = $state(false)
  let greeting = $state<string | null>(null)

  function sayHello(): void {
    greeting = `Hello, ${name.trim() || 'stranger'}${excited ? '!' : '.'}`
  }
</script>

<main class="flex min-h-screen items-center justify-center bg-base-200 p-6">
  <div class="card w-full max-w-md bg-base-100 shadow-xl">
    <form
      class="card-body gap-4"
      onsubmit={(event) => {
        event.preventDefault()
        sayHello()
      }}
    >
      <h1 class="card-title text-2xl">
        <i class="ph ph-hand-waving text-2xl"></i>Hello from Electron renderer!
      </h1>
      <p class="text-sm opacity-70">Built with Svelte, Tailwind CSS and daisyUI, using the sunset theme.</p>

      <label class="flex flex-col gap-1.5">
        <span class="text-xs opacity-70">Your name</span>
        <input class="input w-full" placeholder="Ada Lovelace" bind:value={name} data-testid="name" />
      </label>

      <label class="flex items-center gap-2 text-sm">
        <input type="checkbox" class="toggle toggle-sm" bind:checked={excited} data-testid="excited" />
        Excited
      </label>

      {#if greeting}
        <p class="text-lg" data-testid="greeting">{greeting}</p>
      {/if}

      <div class="card-actions justify-end">
        <button type="button" class="btn btn-ghost" onclick={() => window.electrontemplate.openFeedback()}>
          <i class="ph ph-chat-circle-text text-base"></i>Send feedback
        </button>
        <button type="submit" class="btn btn-neutral">
          <i class="ph ph-paper-plane-tilt text-base"></i>Say hello
        </button>
      </div>
    </form>
  </div>
</main>
