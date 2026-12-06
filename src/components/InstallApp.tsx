import { Show, createSignal, onCleanup, onMount } from 'solid-js'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed', platform: string }>
}

/** Android/Chromium install affordance for the existing PWA. */
const InstallApp = () => {
  const [installPrompt, setInstallPrompt] = createSignal<BeforeInstallPromptEvent>()
  const [installed, setInstalled] = createSignal(false)

  onMount(() => {
    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault()
      setInstallPrompt(event as BeforeInstallPromptEvent)
    }
    const onAppInstalled = () => {
      setInstalled(true)
      setInstallPrompt(undefined)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt)
    window.addEventListener('appinstalled', onAppInstalled)
    onCleanup(() => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt)
      window.removeEventListener('appinstalled', onAppInstalled)
    })
  })

  const install = async() => {
    const prompt = installPrompt()
    if (!prompt)
      return
    await prompt.prompt()
    const choice = await prompt.userChoice
    if (choice.outcome === 'accepted')
      setInstalled(true)
    setInstallPrompt(undefined)
  }

  return (
    <Show when={installPrompt() && !installed()}>
      <button
        type="button"
        class="app-install-button"
        onClick={install}
        aria-label="安装 StudyChat 到设备"
        title="安装 StudyChat"
      >
        安装应用
      </button>
    </Show>
  )
}

export default InstallApp
