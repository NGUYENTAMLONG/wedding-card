#!/bin/sh
# Xuất ảnh cưới cho style-8 (JPEG nén, thu nhỏ vừa dùng). Chạy từ thư mục gốc: sh style-8/tools/images.sh  (cần ffmpeg)
SRC=assets/wedding_images; OUT=style-8/assets/images
x() { ffmpeg -v error -y -i "$SRC/$1" -vf "scale='min($3,iw)':-2" -q:v 4 "$OUT/$2.jpg"; }
x c12b22351312f26b5bb16661cb19e97d.jpg hero 900
x 743c90e84defaec7c8cbffe8b5652fb6.jpg bride 640
x groom_1.jpg groom 640
x 27d2a82d3798853262a883b77894485c.jpg veil 720
x weeding.jpg dance 900
x 18fc53de0cf4f1a1afad6b4e0b90a096.jpg g-meadow 720
x 2dce466ab39209908355ff9d3e0e2e87.jpg g-twilight 720
x 84dfc3fbdce8a568e648478b0b1501ec.jpg g-field 720
x groom_2.jpg g-groom 720
