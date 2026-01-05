use std::sync::atomic::{AtomicBool, Ordering};
use tauri::{
    menu::{Menu, MenuItem, PredefinedMenuItem, Submenu},
    tray::{TrayIconBuilder, TrayIconEvent, MouseButtonState},
    Emitter, Manager, WindowEvent,
};

#[cfg(target_os = "macos")]
use tauri::ActivationPolicy;

#[cfg(target_os = "macos")]
fn set_dock_icon(icon_data: &[u8]) {
    use cocoa::appkit::{NSApp, NSApplication, NSImage};
    use cocoa::base::nil;
    use cocoa::foundation::NSData;
    use objc::rc::autoreleasepool;

    autoreleasepool(|| unsafe {
        let app = NSApp();
        let data = NSData::dataWithBytes_length_(
            nil,
            icon_data.as_ptr() as *const std::ffi::c_void,
            icon_data.len() as u64,
        );
        let icon = NSImage::initWithData_(NSImage::alloc(nil), data);
        app.setApplicationIconImage_(icon);
    });
}

// Track window visibility ourselves - is_visible() is unreliable on macOS
static WINDOW_VISIBLE: AtomicBool = AtomicBool::new(true);

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

fn create_tray_menu(app: &tauri::AppHandle) -> tauri::Result<Menu<tauri::Wry>> {
    let status = MenuItem::with_id(app, "status", "📊 Today's Progress", false, None::<&str>)?;

    let walk = MenuItem::with_id(app, "toggle_morningWalk", "🚶 Morning Walk", true, None::<&str>)?;
    let gym = MenuItem::with_id(app, "toggle_gym", "💪 Gym", true, None::<&str>)?;
    let deep_work = MenuItem::with_id(app, "toggle_deepWork", "🎯 Deep Work", true, None::<&str>)?;
    let leetcode = MenuItem::with_id(app, "toggle_leetcode", "🧩 LeetCode", true, None::<&str>)?;
    let learning = MenuItem::with_id(app, "toggle_learning", "📚 Learning", true, None::<&str>)?;
    let chess = MenuItem::with_id(app, "toggle_chess", "♟️ Chess", true, None::<&str>)?;

    let separator1 = PredefinedMenuItem::separator(app)?;
    let separator2 = PredefinedMenuItem::separator(app)?;

    let habits_menu = Submenu::with_items(
        app,
        "Quick Toggle",
        true,
        &[&walk, &gym, &deep_work, &leetcode, &learning, &chess],
    )?;

    let show = MenuItem::with_id(app, "show", "Open Reflect", true, None::<&str>)?;
    let quit = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;

    Menu::with_items(app, &[&status, &separator1, &habits_menu, &separator2, &show, &quit])
}

fn show_window(app: &tauri::AppHandle) {
    // Set state FIRST to prevent race conditions
    WINDOW_VISIBLE.store(true, Ordering::SeqCst);

    #[cfg(target_os = "macos")]
    {
        let _ = app.set_activation_policy(ActivationPolicy::Regular);
        // Set dock icon from embedded resource
        let icon_bytes = include_bytes!("../icons/128x128.png");
        set_dock_icon(icon_bytes);
    }

    if let Some(window) = app.get_webview_window("main") {
        let _ = window.show();
        let _ = window.unminimize();
        let _ = window.set_focus();
    }
}

fn hide_window(app: &tauri::AppHandle) {
    // Set state FIRST to prevent race conditions
    WINDOW_VISIBLE.store(false, Ordering::SeqCst);

    if let Some(window) = app.get_webview_window("main") {
        let _ = window.hide();
    }

    #[cfg(target_os = "macos")]
    let _ = app.set_activation_policy(ActivationPolicy::Accessory);
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![greet])
        .setup(|app| {
            // Run as menu bar app only - no dock icon
            #[cfg(target_os = "macos")]
            let _ = app.set_activation_policy(ActivationPolicy::Accessory);

            let menu = create_tray_menu(app.handle())?;

            let _tray = TrayIconBuilder::new()
                .icon(app.default_window_icon().unwrap().clone())
                .menu(&menu)
                .show_menu_on_left_click(false)
                .tooltip("Reflect - Perfect Day Tracker")
                .on_menu_event(|app, event| {
                    let event_id = event.id.as_ref();

                    if event_id.starts_with("toggle_") {
                        let habit = event_id.strip_prefix("toggle_").unwrap_or("");
                        let _ = app.emit("toggle-habit", habit);
                        show_window(app);
                        return;
                    }

                    match event_id {
                        "show" => show_window(app),
                        "quit" => app.exit(0),
                        _ => {}
                    }
                })
                .on_tray_icon_event(|tray, event| {
                    // Only handle left-click release (not press, not right-click)
                    if let TrayIconEvent::Click {
                        button: tauri::tray::MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event {
                        let app = tray.app_handle();
                        // Use our atomic state - is_visible() is unreliable on macOS
                        if WINDOW_VISIBLE.load(Ordering::SeqCst) {
                            hide_window(app);
                        } else {
                            show_window(app);
                        }
                    }
                })
                .build(app)?;

            Ok(())
        })
        .on_window_event(|window, event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                hide_window(window.app_handle());
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
