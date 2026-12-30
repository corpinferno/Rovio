package com.seyahatrota.app.core.navigation

import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.seyahatrota.app.core.theme.ThemeMode
import com.seyahatrota.app.core.ui.TravelBottomNavBar
import com.seyahatrota.app.feature.home.HomeScreen
import com.seyahatrota.app.feature.home.HomeStats
import com.seyahatrota.app.feature.map.MapScreen
import com.seyahatrota.app.feature.settings.SettingsScreen
import com.seyahatrota.app.feature.studio.VideoStudioScreen
import com.seyahatrota.app.feature.trips.TripsScreen

@Composable
fun TravelAppScaffold(
    themeMode: ThemeMode,
    onThemeModeChange: (ThemeMode) -> Unit
) {
    val navController = rememberNavController()
    val backStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = backStackEntry?.destination?.route

    fun navigateSingleTop(destination: NavDestination) {
        navController.navigate(destination.route) {
            popUpTo(navController.graph.findStartDestination().id) {
                saveState = true
            }
            launchSingleTop = true
            restoreState = true
        }
    }

    Scaffold(
        bottomBar = {
            TravelBottomNavBar(
                currentRoute = currentRoute,
                onNavigate = ::navigateSingleTop
            )
        }
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = NavDestination.HOME.route,
            modifier = Modifier.padding(innerPadding),
            enterTransition = { fadeIn() },
            exitTransition = { fadeOut() }
        ) {
            composable(NavDestination.HOME.route) {
                HomeScreen(
                    stats = HomeStats(),
                    onCreateTripClick = { navigateSingleTop(NavDestination.MAP) },
                    onViewTripsClick = { navigateSingleTop(NavDestination.TRIPS) }
                )
            }
            composable(NavDestination.TRIPS.route) {
                TripsScreen()
            }
            composable(NavDestination.MAP.route) {
                MapScreen()
            }
            composable(NavDestination.STUDIO.route) {
                VideoStudioScreen()
            }
            composable(NavDestination.SETTINGS.route) {
                SettingsScreen(
                    themeMode = themeMode,
                    onThemeModeChange = onThemeModeChange
                )
            }
        }
    }
}
