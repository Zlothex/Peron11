#!/bin/bash
# ham/*.mp3 → oyun/*.mp3 : sessizlik kırp, düzey eşitle, anonsa gar hoparlörü
cd "$(dirname "$0")"; mkdir -p oyun
T="silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
for f in ham/*.mp3; do i=$(basename "$f" .mp3); case $i in
 anons_*) X="$T,highpass=f=380,lowpass=f=3300,acompressor=threshold=-20dB:ratio=6,volume=4dB,apad=pad_dur=1.6,aecho=.8:.7:140|290|460:.38|.24|.14,loudnorm=I=-19:TP=-2";;
 krueger_werda) X="$T,apad=pad_dur=1.2,aecho=.8:.7:180|370:.35|.18,loudnorm=I=-17:TP=-2";;
 otobus_*) X="$T,highpass=f=200,lowpass=f=5000,apad=pad_dur=0.4,aecho=.8:.6:45:.25,loudnorm=I=-18:TP=-2";;
 *) X="$T,apad=pad_dur=0.4,aecho=.8:.6:60:.15,loudnorm=I=-17:TP=-2";;esac
ffmpeg -v error -y -i "$f" -af "$X" -ac 1 -ar 32000 -b:a 48k oyun/$i.mp3; done; du -ch oyun/*.mp3 | tail -1
