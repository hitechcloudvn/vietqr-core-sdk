cmake_minimum_required(VERSION 3.12)
project(vietqr_c C)

set(CMAKE_C_STANDARD 99)
set(CMAKE_C_STANDARD_REQUIRED ON)

include_directories(include)

add_library(vietqr_static STATIC src/vietqr.c)
set_target_properties(vietqr_static PROPERTIES OUTPUT_NAME vietqr)

add_library(vietqr_shared SHARED src/vietqr.c)
set_target_properties(vietqr_shared PROPERTIES OUTPUT_NAME vietqr)
target_compile_definitions(vietqr_shared PRIVATE VIETQR_BUILD_DLL)

# Test executable
add_executable(vietqr_test tests/test_vietqr.c)
target_link_libraries(vietqr_test PRIVATE vietqr_static)

enable_testing()
add_test(NAME vietqr_test COMMAND vietqr_test)
