#![cfg_attr(
  all(not(debug_assertions), target_os = "windows"),
  windows_subsystem = "windows"
)]

use std::sync::Mutex;
use tauri::{Manager, RunEvent};
use tauri_plugin_shell::process::{CommandChild, CommandEvent};
use tauri_plugin_shell::ShellExt;

fn main() {
  let app = tauri::Builder::default()
    .plugin(tauri_plugin_shell::init())
    .plugin(tauri_plugin_opener::init())
    .setup(|app| {
      let (mut rx, child) = app
        .shell()
        .sidecar("express-sidecar")
        .expect("sidecar not configured")
        .spawn()
        .expect("failed to spawn sidecar");

      app.manage(Mutex::new(Some(child)));

      tauri::async_runtime::spawn(async move {
        while let Some(event) = rx.recv().await {
          match event {
            CommandEvent::Stdout(data) => {
              println!("sidecar: {}", String::from_utf8_lossy(&data));
            }
            CommandEvent::Stderr(data) => {
              eprintln!("sidecar err: {}", String::from_utf8_lossy(&data));
            }
            _ => {}
          }
        }
      });

      Ok(())
    })
    .build(tauri::generate_context!())
    .expect("error while building tauri application");

  app.run(|app_handle, event| {
    if let RunEvent::Exit { .. } = event {
      if let Some(state) = app_handle.try_state::<Mutex<Option<CommandChild>>>() {
        if let Ok(mut guard) = state.lock() {
          if let Some(mut child) = guard.take() {
            let _ = child.kill();
          }
        }
      }
    }
  });
}
