#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{
    menu::{CheckMenuItem, Menu, MenuItem, PredefinedMenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Emitter, Manager, PhysicalPosition, WindowEvent,
};
use tauri_plugin_autostart::{MacosLauncher, ManagerExt};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut, ShortcutState};

// Se prueban en orden; el primero que el sistema deje registrar se usa.
// (Ctrl+Shift+Space lo ocupa la app de Claude.)
const SHORTCUTS: [&str; 3] = [
    "CommandOrControl+Shift+E",
    "CommandOrControl+Shift+J",
    "CommandOrControl+Alt+Shift+E",
];

/// Muestra la ventana junto al cursor (limitada al monitor) y avisa al frontend.
fn show(app: &AppHandle) {
    let Some(w) = app.get_webview_window("main") else { return };
    if let (Ok(c), Ok(sz)) = (app.cursor_position(), w.outer_size()) {
        if let Ok(Some(m)) = app.monitor_from_point(c.x, c.y) {
            let (mp, ms) = (m.position(), m.size());
            let (ww, wh) = (sz.width as i32, sz.height as i32);
            let x = (c.x as i32 - ww / 2).clamp(mp.x, (mp.x + ms.width as i32 - ww).max(mp.x));
            let y = (c.y as i32 - wh / 2).clamp(mp.y, (mp.y + ms.height as i32 - wh).max(mp.y));
            let _ = w.set_position(PhysicalPosition::new(x, y));
        }
    }
    let _ = w.show();
    let _ = w.set_focus();
    let _ = w.emit("shown", ());
}

fn toggle(app: &AppHandle) {
    match app.get_webview_window("main") {
        // Visible y con foco -> ocultar. Visible pero detrás de otra app -> traer al frente.
        Some(w) if w.is_visible().unwrap_or(false) && w.is_focused().unwrap_or(false) => {
            let _ = w.hide();
        }
        _ => show(app),
    }
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _, _| show(app)))
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_autostart::init(MacosLauncher::LaunchAgent, None))
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, _, ev| {
                    if ev.state() == ShortcutState::Pressed {
                        toggle(app);
                    }
                })
                .build(),
        )
        .setup(|app| {
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);

            let open = MenuItem::with_id(app, "open", "Abrir", true, None::<&str>)?;
            let login = CheckMenuItem::with_id(
                app,
                "login",
                "Iniciar con el sistema",
                true,
                app.autolaunch().is_enabled().unwrap_or(false),
                None::<&str>,
            )?;
            let quit = MenuItem::with_id(app, "quit", "Salir", true, None::<&str>)?;
            let menu = Menu::with_items(
                app,
                &[&open, &login, &PredefinedMenuItem::separator(app)?, &quit],
            )?;

            let mut tray = TrayIconBuilder::new()
                .tooltip("Emojis")
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(move |app, ev| match ev.id().as_ref() {
                    "open" => show(app),
                    "quit" => app.exit(0),
                    "login" => {
                        let al = app.autolaunch();
                        let _ = if al.is_enabled().unwrap_or(false) { al.disable() } else { al.enable() };
                    }
                    _ => {}
                })
                .on_tray_icon_event(|tray, ev| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = ev
                    {
                        toggle(tray.app_handle());
                    }
                });
            if let Some(icon) = app.default_window_icon() {
                tray = tray.icon(icon.clone());
            }
            tray.build(app)?;

            let gs = app.global_shortcut();
            for sc in SHORTCUTS {
                if sc.parse::<Shortcut>().map(|k| gs.register(k)).map_or(false, |r| r.is_ok()) {
                    break;
                }
            }
            Ok(())
        })
        .on_window_event(|w, ev| match ev {
            // Cerrar solo oculta: la app sigue en segundo plano.
            // Perder el foco NO oculta, así Alt+Tab funciona como en cualquier ventana.
            WindowEvent::CloseRequested { api, .. } => {
                api.prevent_close();
                let _ = w.hide();
            }
            _ => {}
        })
        .run(tauri::generate_context!())
        .expect("error al iniciar la app");
}
