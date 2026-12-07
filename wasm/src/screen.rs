use rust8::constants::{SCREEN_HEIGHT, SCREEN_WIDTH};
use rust8::graphic::Pixel;
use wasm_bindgen::{Clamped, prelude::*};
use web_sys::{CanvasRenderingContext2d, ImageData};

pub struct Screen {
    renderer: CanvasRenderingContext2d,
}

fn renderer_from_canvas_ref(
    canvas_ref: &web_sys::HtmlCanvasElement,
) -> Result<CanvasRenderingContext2d, JsValue> {
    let context = canvas_ref
        .get_context("2d")?
        .unwrap()
        .dyn_into::<CanvasRenderingContext2d>()?;

    Ok(context)
}

impl Screen {
    pub fn new(canvas_ref: &web_sys::HtmlCanvasElement) -> Result<Screen, JsValue> {
        Ok(Screen {
            renderer: renderer_from_canvas_ref(canvas_ref)?,
        })
    }

    pub fn draw(&mut self, framebuffer: &[[Pixel; SCREEN_WIDTH]; SCREEN_HEIGHT]) {
        let mut buffer = [0; SCREEN_HEIGHT * SCREEN_WIDTH * 4];

        for (y, row_data) in framebuffer.iter().enumerate() {
            for (x, pixel) in row_data.iter().enumerate() {
                let color = match pixel {
                    Pixel::On => [246, 243, 234, 255],
                    Pixel::Off => [18, 18, 18, 255],
                };

                let idx = (x + y * SCREEN_WIDTH) * 4;

                buffer[idx..idx + 4].copy_from_slice(&color);
            }
        }

        let image_data = ImageData::new_with_u8_clamped_array_and_sh(
            Clamped(&buffer),
            SCREEN_WIDTH as u32,
            SCREEN_HEIGHT as u32,
        ).unwrap();
        
        self.renderer.put_image_data(&image_data, 0.0, 0.0).unwrap();
    }
}
