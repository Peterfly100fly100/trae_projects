package com.department.management.config;

import com.department.management.entity.OvertimeRecord;
import com.department.management.entity.TripRecord;
import com.department.management.entity.User;
import com.department.management.entity.UserStatus;
import com.department.management.repository.OvertimeRepository;
import com.department.management.repository.TripRepository;
import com.department.management.repository.UserRepository;
import com.department.management.repository.UserStatusRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

/**
 * 数据初始化器 - 创建测试数据
 */
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final UserStatusRepository userStatusRepository;
    private final OvertimeRepository overtimeRepository;
    private final TripRepository tripRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // 创建管理员账户
        if (!userRepository.existsByUsername("admin")) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setPassword(passwordEncoder.encode("admin"));
            admin.setRealName("系统管理员");
            admin.setIsAdmin(1);
            admin.setStatus(1);
            User savedAdmin = userRepository.save(admin);

            UserStatus adminStatus = new UserStatus();
            adminStatus.setUserId(savedAdmin.getId());
            adminStatus.setStatus("on_duty");
            userStatusRepository.save(adminStatus);

            System.out.println("默认管理员账户已创建: admin/admin");
        }

        // 创建测试用户1
        if (!userRepository.existsByUsername("zhangsan")) {
            User user1 = new User();
            user1.setUsername("zhangsan");
            user1.setPassword(passwordEncoder.encode("123456"));
            user1.setRealName("张三");
            user1.setEmail("zhangsan@test.com");
            user1.setPhone("13800138001");
            user1.setIsAdmin(0);
            user1.setStatus(1);
            User savedUser1 = userRepository.save(user1);

            UserStatus status1 = new UserStatus();
            status1.setUserId(savedUser1.getId());
            status1.setStatus("on_duty");
            userStatusRepository.save(status1);

            // 添加张三5月28日的加班记录
            OvertimeRecord ot1 = new OvertimeRecord();
            ot1.setUserId(savedUser1.getId());
            ot1.setDate(LocalDate.now().minusDays(3));
            ot1.setHours(3);
            ot1.setRemark("项目赶工");
            overtimeRepository.save(ot1);

            // 添加张三5月30日的加班记录
            OvertimeRecord ot2 = new OvertimeRecord();
            ot2.setUserId(savedUser1.getId());
            ot2.setDate(LocalDate.now().minusDays(1));
            ot2.setHours(2);
            ot2.setRemark("代码审查");
            overtimeRepository.save(ot2);

            System.out.println("测试用户已创建: zhangsan/123456");
        }

        // 创建测试用户2
        if (!userRepository.existsByUsername("lisi")) {
            User user2 = new User();
            user2.setUsername("lisi");
            user2.setPassword(passwordEncoder.encode("123456"));
            user2.setRealName("李四");
            user2.setEmail("lisi@test.com");
            user2.setPhone("13800138002");
            user2.setIsAdmin(0);
            user2.setStatus(1);
            User savedUser2 = userRepository.save(user2);

            UserStatus status2 = new UserStatus();
            status2.setUserId(savedUser2.getId());
            status2.setStatus("business_trip");
            userStatusRepository.save(status2);

            // 添加李四5月29日的出差记录（出差）
            TripRecord trip1 = new TripRecord();
            trip1.setUserId(savedUser2.getId());
            trip1.setStartDate(LocalDate.now().minusDays(2));
            trip1.setDestination("客户现场");
            trip1.setTaskLeader("王经理");
            trip1.setReason("技术支持");
            trip1.setStatus("in_progress");
            tripRepository.save(trip1);

            // 添加李四今天的返回记录
            TripRecord trip2 = new TripRecord();
            trip2.setUserId(savedUser2.getId());
            trip2.setStartDate(LocalDate.now());
            trip2.setDestination("公司");
            trip2.setTaskLeader("王经理");
            trip2.setReason("完成任务返回");
            trip2.setStatus("completed");
            tripRepository.save(trip2);

            System.out.println("测试用户已创建: lisi/123456");
        }

        // 创建测试用户3
        if (!userRepository.existsByUsername("wangwu")) {
            User user3 = new User();
            user3.setUsername("wangwu");
            user3.setPassword(passwordEncoder.encode("123456"));
            user3.setRealName("王五");
            user3.setEmail("wangwu@test.com");
            user3.setPhone("13800138003");
            user3.setIsAdmin(0);
            user3.setStatus(1);
            User savedUser3 = userRepository.save(user3);

            UserStatus status3 = new UserStatus();
            status3.setUserId(savedUser3.getId());
            status3.setStatus("business_trip");
            userStatusRepository.save(status3);

            // 添加王五今天的出差记录
            TripRecord trip3 = new TripRecord();
            trip3.setUserId(savedUser3.getId());
            trip3.setStartDate(LocalDate.now());
            trip3.setDestination("研讨会现场");
            trip3.setTaskLeader("李总监");
            trip3.setReason("参加行业研讨会");
            trip3.setStatus("in_progress");
            tripRepository.save(trip3);

            System.out.println("测试用户已创建: wangwu/123456");
        }

        // 创建测试用户4
        if (!userRepository.existsByUsername("zhaoliu")) {
            User user4 = new User();
            user4.setUsername("zhaoliu");
            user4.setPassword(passwordEncoder.encode("123456"));
            user4.setRealName("赵六");
            user4.setEmail("zhaoliu@test.com");
            user4.setPhone("13800138004");
            user4.setIsAdmin(0);
            user4.setStatus(1);
            User savedUser4 = userRepository.save(user4);

            UserStatus status4 = new UserStatus();
            status4.setUserId(savedUser4.getId());
            status4.setStatus("on_duty");
            userStatusRepository.save(status4);

            // 添加赵六今天的加班记录
            OvertimeRecord ot3 = new OvertimeRecord();
            ot3.setUserId(savedUser4.getId());
            ot3.setDate(LocalDate.now());
            ot3.setHours(4);
            ot3.setRemark("紧急修复bug");
            overtimeRepository.save(ot3);

            System.out.println("测试用户已创建: zhaoliu/123456");
        }

        // 创建测试用户5
        if (!userRepository.existsByUsername("sunqi")) {
            User user5 = new User();
            user5.setUsername("sunqi");
            user5.setPassword(passwordEncoder.encode("123456"));
            user5.setRealName("孙七");
            user5.setEmail("sunqi@test.com");
            user5.setPhone("13800138005");
            user5.setIsAdmin(0);
            user5.setStatus(1);
            User savedUser5 = userRepository.save(user5);

            UserStatus status5 = new UserStatus();
            status5.setUserId(savedUser5.getId());
            status5.setStatus("on_duty");
            userStatusRepository.save(status5);

            System.out.println("测试用户已创建: sunqi/123456");
        }

        System.out.println("================================");
        System.out.println("测试数据初始化完成!");
        System.out.println("可用账户:");
        System.out.println("  admin/admin (管理员)");
        System.out.println("  zhangsan/123456 (在岗,有加班记录)");
        System.out.println("  lisi/123456 (今日返回)");
        System.out.println("  wangwu/123456 (出差中)");
        System.out.println("  zhaoliu/123456 (在岗,今日加班4小时)");
        System.out.println("  sunqi/123456 (在岗)");
        System.out.println("================================");
    }
}