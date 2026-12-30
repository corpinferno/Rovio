package com.seyahatrota.app.core.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.dp

enum class ThemeMode(val label: String) {
    SYSTEM("Sistem"),
    LIGHT("Açık"),
    DARK("Koyu")
}

private val LightColors = lightColorScheme(
    primary = OceanTealLight,
    onPrimary = CardSurfaceLight,
    primaryContainer = OceanTealContainerLight,
    onPrimaryContainer = InkPrimaryLight,
    secondary = RouteAmberLight,
    onSecondary = CardSurfaceLight,
    secondaryContainer = RouteAmberContainerLight,
    onSecondaryContainer = InkPrimaryLight,
    tertiary = ForestSageLight,
    background = PaperBackgroundLight,
    onBackground = InkPrimaryLight,
    surface = CardSurfaceLight,
    onSurface = InkPrimaryLight,
    surfaceVariant = SoftSurfaceVariantLight,
    onSurfaceVariant = InkSecondaryLight,
    outline = HairlineOutlineLight
)

private val DarkColors = darkColorScheme(
    primary = OceanTealDark,
    onPrimary = NightBackgroundDark,
    primaryContainer = OceanTealContainerDark,
    onPrimaryContainer = InkPrimaryDark,
    secondary = RouteAmberDark,
    onSecondary = NightBackgroundDark,
    secondaryContainer = RouteAmberContainerDark,
    onSecondaryContainer = InkPrimaryDark,
    tertiary = ForestSageDark,
    background = NightBackgroundDark,
    onBackground = InkPrimaryDark,
    surface = CardSurfaceDark,
    onSurface = InkPrimaryDark,
    surfaceVariant = SoftSurfaceVariantDark,
    onSurfaceVariant = InkSecondaryDark,
    outline = HairlineOutlineDark
)

private val SeyahatRotaShapes = Shapes(
    small = RoundedCornerShape(12.dp),
    medium = RoundedCornerShape(18.dp),
    large = RoundedCornerShape(24.dp)
)

@Composable
fun SeyahatRotaTheme(
    themeMode: ThemeMode = ThemeMode.SYSTEM,
    content: @Composable () -> Unit
) {
    val useDarkTheme = when (themeMode) {
        ThemeMode.SYSTEM -> isSystemInDarkTheme()
        ThemeMode.LIGHT -> false
        ThemeMode.DARK -> true
    }

    MaterialTheme(
        colorScheme = if (useDarkTheme) DarkColors else LightColors,
        typography = SeyahatRotaTypography,
        shapes = SeyahatRotaShapes,
        content = content
    )
}
