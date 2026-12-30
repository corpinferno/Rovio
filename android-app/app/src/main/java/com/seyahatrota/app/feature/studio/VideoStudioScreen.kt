package com.seyahatrota.app.feature.studio

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.MovieCreation
import androidx.compose.runtime.Composable
import com.seyahatrota.app.core.ui.StagePlaceholderScreen

@Composable
fun VideoStudioScreen() {
    StagePlaceholderScreen(
        title = "Video Stüdyosu",
        stageLabel = "Aşama 6–7 — Cihaz İçi Video Üretimi",
        description = "Bağımsız animasyon sahnesi, 9:16 / 16:9 / 1:1 format seçimi, hız ayarı ve Media3 Transformer ile MP4 dışa aktarma burada yer alacaktır.",
        icon = Icons.Outlined.MovieCreation
    )
}
